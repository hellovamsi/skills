'use strict';
const fs = require('node:fs');
const {resolve, join} = require('node:path');
const {pathToFileURL} = require('node:url');
const {createRequire} = require('node:module');
const {spawn, execFileSync} = require('node:child_process');
const {pipeline} = require('node:stream/promises');

const {parseArgs} = require('node:util');
const {cutPlan} = require('./flight.cjs');
const usage = `node render.cjs wide|vertical preview index.html new-directory [--seconds N]
node render.cjs wide|vertical export index.html music.wav new-film.mp4 [--seconds N]
node render.cjs wide|vertical check film.mp4 [--seconds N]`;

function inspect(path) {
  return JSON.parse(execFileSync('ffprobe', ['-v','error','-show_streams','-of','json',resolve(path)],
    {encoding:'utf8'})).streams;
}

function checkAudio(audio, spec, tolerance = 1/spec.fps) {
  if (audio?.channels !== 2 || Number(audio.sample_rate) !== spec.rate ||
      !(Math.abs(Number(audio.duration) - spec.seconds) <= tolerance))
    throw Error(`Expected ${spec.seconds}s stereo at ${spec.rate} Hz`);
}

function verify(file, cut, requested) {
  const streams = inspect(file);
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
  execFileSync('ffmpeg', ['-v','error','-xerror','-i',resolve(file),'-map','0:v','-map','0:a','-f','null','-'],
    {stdio:'inherit'});
  console.log(`Verified ${file} — ${spec.seconds}s, ${video.nb_frames} frames, ${audio.sample_rate} Hz stereo, full decode`);
}

async function main() {
  const {positionals, values} = parseArgs({
    options: {seconds: {type:'string'}}, allowPositionals:true
  });
  const [cut, action, input, dest, output, ...extra] = positionals;
  if (!input || extra.length) throw Error(usage);
  const requested = values.seconds === undefined ? undefined : Number(values.seconds);
  if (action === 'check' && !dest) return verify(input, cut, requested);
  const preview = action === 'preview';
  if (!dest || (preview ? output : action !== 'export' || !output?.endsWith('.mp4'))) throw Error(usage);
  if (!preview && fs.existsSync(output)) throw Error('Choose a new output path');
  const audio = preview ? null : inspect(dest).find(s => s.codec_type === 'audio');
  const spec = cutPlan(cut, requested ?? (preview ? undefined : Number(audio?.duration)));
  const {width,height,fps,seconds} = spec;
  if (!preview) checkAudio(audio,spec,1/spec.rate);
  const {chromium} = createRequire(resolve(input))('playwright');
  const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || undefined});
  try {
    const page = await browser.newPage({viewport:{width,height}, deviceScaleFactor:1, offline:true});
    let failure;
    page.on('pageerror', e => { failure = e; });
    const url = pathToFileURL(resolve(input));
    url.hash = 'render-' + cut;
    await page.goto(url.href);
    if (failure) throw failure;
    await page.waitForFunction(() => typeof window.drawFlight === 'function', null, {timeout:10000});
    async function frame(t) {
      const data = await page.evaluate(async ({cut,t,width,height,seconds}) => {
        const canvas = await window.drawFlight(cut,t,seconds);
        if (!(canvas instanceof HTMLCanvasElement) || canvas.width !== width || canvas.height !== height)
          throw Error('drawFlight must return a canvas matching the viewport in pixels');
        return canvas.toDataURL('image/jpeg',0.98).split(',')[1];
      }, {cut,t,width,height,seconds});
      if (failure) throw failure;
      return Buffer.from(data, 'base64');
    }
    if (preview) {
      fs.mkdirSync(dest);
      for (const stamp of spec.previews) {
        fs.writeFileSync(join(dest,stamp.toFixed(3).padStart(6,'0')+'.jpg'),await frame(stamp));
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
    const encoder = spawn('ffmpeg', ['-v','error','-n','-f','image2pipe','-framerate',String(fps),
      '-vcodec','mjpeg','-i','pipe:0','-i',resolve(dest),'-map','0:v:0','-map','1:a:0',
      '-vf','scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
      '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
      '-c:v','libx264','-preset','fast','-crf','17','-c:a','aac','-b:a','224k',
      '-movflags','+faststart',resolve(output)], {stdio:['pipe','ignore','inherit']});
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
    await browser.close();
  }
  verify(output,cut,seconds);
}
main().catch(e => {console.error(e.message); process.exitCode = 1;});
