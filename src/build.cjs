const fs = require('node:fs')
fs.writeFileSync(
  'index.html',
  fs
    .readFileSync('src/demo.html', 'utf8')
    .replace(
      '../Neon Rift.mp3',
      'data:audio/mpeg;base64,' + fs.readFileSync('Neon Rift.mp3').toString('base64'),
    ),
)
