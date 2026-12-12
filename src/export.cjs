const pw = require('playwright-core'),
  { spawn } = require('node:child_process'),
  { once } = require('node:events')
;(async () => {
  let browser = await pw.chromium.launch({ channel: 'chrome', args: ['--disable-gpu'] })
  try {
    let p = await browser.newPage()
    p.on('pageerror', console.error)
    await p.addInitScript(() => (window.requestAnimationFrame = () => {}))
    await p.goto('file://' + process.cwd() + '/index.html')
    let enc = spawn(
      'ffmpeg',
      [
        '-y',
        '-loglevel',
        'error',
        '-f',
        'image2pipe',
        '-c:v',
        'mjpeg',
        '-framerate',
        '50',
        '-i',
        '-',
        '-i',
        'Neon Rift.mp3',
        '-c:v',
        'libx264',
        '-preset',
        'veryfast',
        '-threads',
        '5',
        '-crf',
        '19',
        '-pix_fmt',
        'yuv420p',
        '-c:a',
        'aac',
        '-b:a',
        '224k',
        '-movflags',
        '+faststart',
        'Neon Rift.mp4',
      ],
      { stdio: ['pipe', 'ignore', 'inherit'] },
    )
    for (let i = 0; i < 4800; i += 12) {
      let frames = await p.evaluate(
        (i) =>
          Array.from({ length: 12 }, (_, j) => {
            draw((i + j) / 50)
            return screenCanvas.toDataURL('image/jpeg', 0.965).split(',')[1]
          }),
        i,
      )
      for (let f of frames) if (!enc.stdin.write(Buffer.from(f, 'base64'))) await once(enc.stdin, 'drain')
      if (i % 240 === 0) console.log(i, new Date())
    }
    enc.stdin.end()
    const [status] = await once(enc, 'exit')
    if (status !== 0) throw Error('FFmpeg export failed')
  } finally {
    await browser.close()
  }
})()
