'use strict';
const fs = require('node:fs');
const {join} = require('node:path');
const {file,read,gate} = require('./permissions.cjs');
const {dependency,binary,childEnv} = require('./tools.cjs');
const {spawn, execFileSync} = require('node:child_process');
const {pipeline} = require('node:stream/promises');

const {parseArgs} = require('node:util');
const {cutPlan} = require('./flight.cjs');
const usage = `node render.cjs wide|vertical preview index.html new-directory [--seconds N]
node render.cjs wide|vertical export index.html music.wav new-film.mp4 [--seconds N]
node render.cjs wide|vertical check film.mp4 [--seconds N]`;

const bounded = {env:childEnv(),timeout:120000,killSignal:'SIGKILL',maxBuffer:1048576};
const inputArgs = (name,format) => [
  '-protocol_whitelist','file','-threads','2','-f',format,'-i',
  file(name,{max:format==='wav' ? 32*1024**2 : 1024**3})
];

function inspect(path, format) {
  return JSON.parse(execFileSync(binary('ffprobe'), ['-v','error','-show_streams','-of','json',...inputArgs(path,format)],
    {...bounded,encoding:'utf8'})).streams;
}

function checkAudio(audio, spec, tolerance = 1/spec.fps) {
  if (audio?.channels !== 2 || Number(audio.sample_rate) !== spec.rate ||
      !(Math.abs(Number(audio.duration) - spec.seconds) <= tolerance))
    throw Error(`Expected ${spec.seconds}s stereo at ${spec.rate} Hz`);
}

function verify(name, cut, requested) {
  const streams = inspect(name,'mov');
  const video = streams.find(s => s.codec_type === 'video');
  const audio = streams.find(s => s.codec_type === 'audio');
  const spec = cutPlan(cut, requested ?? Number(video?.duration));
  checkAudio(audio, spec);
  const [n,d] = (video?.avg_frame_rate || '').split('/').map(Number);
  if (streams.length !== 2 || video?.codec_name !== 'h264' || audio.codec_name !== 'aac' ||
      !['yuv420p','yuvj420p'].includes(video.pix_fmt) || video.width !== spec.width || video.height !== spec.height ||
      n/d !== spec.fps || Number(video.nb_frames) !== spec.frames ||
      !(Math.abs(Number(video.duration) - spec.seconds) < 1e-6) || streams.some(s => !(Math.abs(+s.start_time) <= 1/spec.fps)))
    throw Error('Unexpected stream, dimensions, timing, codec or frame count for this cut');
  execFileSync(binary('ffmpeg'), ['-v','error','-xerror',...inputArgs(name,'mov'),'-map','0:v','-map','0:a','-f','null','-'],
    {...bounded,stdio:'inherit'});
  console.log(`Verified ${name} — ${spec.seconds}s, ${video.nb_frames} frames, ${audio.sample_rate} Hz stereo, full decode`);
}

async function main() {
  const {positionals, values} = parseArgs({
    options: {seconds: {type:'string'}}, allowPositionals:true
  });
  const [cut, action, input, dest, output, ...extra] = positionals;
  if (!input || extra.length) throw Error(usage);
  if (!['preview','export','check'].includes(action)) throw Error(usage);
  gate(action);
  const requested = values.seconds === undefined ? undefined : Number(values.seconds);
  if (action === 'check' && !dest) return verify(input, cut, requested);
  const preview = action === 'preview';
  if (!dest || (preview ? output : action !== 'export' || !output?.endsWith('.mp4'))) throw Error(usage);
  file(preview ? dest : output,{fresh:true});
  if (input !== 'index.html') throw Error('Use index.html in the project root');
  const html = read(input,1024**2), player = read('player.js',16*1024**2);
  const audio = preview ? null : inspect(dest,"wav").find(s => s.codec_type === 'audio');
  const spec = cutPlan(cut, requested ?? (preview ? undefined : Number(audio?.duration)));
  const {width,height,fps,seconds} = spec;
  if (!preview) checkAudio(audio,spec,1/spec.rate);
  const {chromium} = require(dependency('playwright'));
  const browser = await chromium.launch({
    chromiumSandbox:true,env:childEnv(),timeout:30000,
    channel:process.env.BROWSER_CHANNEL === 'chrome' ? 'chrome' : undefined,
    args:['--disable-background-networking','--disable-extensions','--js-flags=--max-old-space-size=512',
      '--host-resolver-rules=MAP * ~NOTFOUND','--force-webrtc-ip-handling-policy=disable_non_proxied_udp']
  });
  const deadline = setTimeout(() => browser.close().catch(()=>{}), 30*60*1000);
  try {
    const context = await browser.newContext({viewport:{width,height},deviceScaleFactor:1,
      offline:true,serviceWorkers:'block',acceptDownloads:false,permissions:[]});
    const page = await context.newPage();
    let failure;
    const block = () => { failure = Error('Player attempted an unauthorized request'); };
    page.on('pageerror', () => { failure = Error('Player script failed'); });
    context.on('page', popup => { block(); popup.close().catch(()=>{}); });
    await context.routeWebSocket('**/*', socket => { block(); return socket.close(); });
    // Synthetic origin. Neither asset comes from a server or a file: navigation.
    const origin = 'https://city.invalid/';
    const csp = "default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; " +
      "base-uri 'none'; form-action 'none'; frame-ancestors 'none'; sandbox allow-scripts allow-same-origin";
    await context.route('**/*', route => {
      const req = route.request();
      if (req.method() === 'GET' && req.frame() === page.mainFrame()) {
        if (req.url() === origin+'index.html' && req.resourceType() === 'document')
          return route.fulfill({contentType:'text/html',body:html,headers:{'Content-Security-Policy':csp}});
        if (req.url() === origin+'player.js' && req.resourceType() === 'script')
          return route.fulfill({contentType:'application/javascript',body:player});
      }
      block();
      return route.abort();
    });
    await page.goto(origin+'index.html#render-'+cut,{timeout:15000});
    if (failure) throw failure;
    await page.waitForFunction(() => typeof window.drawFlight === 'function', null, {timeout:10000});
    async function frame(t) {
      const timer = setTimeout(() => browser.close().catch(()=>{}),30000);
      try {
        const data = await page.evaluate(async ({cut,t,width,height,seconds}) => {
          const canvas = await window.drawFlight(cut,t,seconds);
          if (!(canvas instanceof HTMLCanvasElement) || canvas.width !== width || canvas.height !== height)
            throw Error('drawFlight must return a canvas matching the viewport in pixels');
          const jpeg = canvas.toDataURL('image/jpeg',0.98).split(',')[1];
          if (!jpeg || jpeg.length > 8*1024**2) throw Error('Invalid frame size');
          return jpeg;
        }, {cut,t,width,height,seconds});
        if (failure) throw failure;
        return Buffer.from(data, 'base64');
      } catch {
        throw Error('Frame capture failed. Check player size, access restrictions and time limits.');
      } finally { clearTimeout(timer); }
    }
    if (preview) {
      fs.mkdirSync(dest);
      for (const stamp of spec.previews) {
        fs.writeFileSync(join(dest,stamp.toFixed(3).padStart(6,'0')+'.jpg'),await frame(stamp),{flag:'wx'});
      }
      console.log('Inspect stills in',dest);
      return;
    }
    async function* frames() {
      for (let i = 0; i < spec.frames; i++) {
        yield await frame(i/fps);
        if ((i+1) % (5*fps) === 0) console.log((i+1)/fps,'of',seconds,'seconds');
      }
    }
    const encoder = spawn(binary('ffmpeg'), ['-v','error','-n','-f','image2pipe','-framerate',String(fps),
      '-vcodec','mjpeg','-threads','2','-protocol_whitelist','pipe','-i','pipe:0',...inputArgs(dest,'wav'),'-map','0:v:0','-map','1:a:0',
      '-vf','scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
      '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
      '-c:v','libx264','-threads','4','-fs','1000000000','-preset','fast','-crf','17','-c:a','aac','-b:a','224k',
      '-movflags','+faststart',file(output,{fresh:true})], {env:childEnv(),timeout:30*60*1000,killSignal:'SIGKILL',stdio:['pipe','ignore','inherit']});
    const done = new Promise((ok,fail) => {
      encoder.on('error',fail);
      encoder.on('close',code => code === 0 ? ok() : fail(Error('FFmpeg exit '+code)));
    });
    try {
      await Promise.all([done,pipeline(frames(),encoder.stdin)]);
    } catch (e) {
      encoder.kill();
      throw e;
    }
  } finally {
    clearTimeout(deadline);
    await browser.close();
  }
  verify(output,cut,seconds);
}
main().catch(e => {console.error(e.message); process.exitCode = 1;});
