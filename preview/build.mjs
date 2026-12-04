import {build} from 'esbuild';
import fs from 'fs';
await build({
  entryPoints: ['preview/entry.tsx'], bundle: true, outfile: 'preview/out/app.js', platform: 'browser',
  alias: {'react-native': 'react-native-web'},
  loader: {'.png': 'dataurl', '.jpg': 'dataurl', '.ttf': 'dataurl'},
  define: {'process.env.NODE_ENV': '"production"', __DEV__: 'false', global: 'window'},
  resolveExtensions: ['.web.tsx', '.web.ts', '.tsx', '.ts', '.web.js', '.js'], logLevel: 'error',
});
const font = n => 'data:font/ttf;base64,' + fs.readFileSync(`assets/fonts/${n}.ttf`).toString('base64');
fs.writeFileSync('preview/out/index.html', `<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><style>
@font-face{font-family:'HankenGrotesk-Light';src:url(${font('HankenGrotesk-Light')})}
@font-face{font-family:'HankenGrotesk-Regular';src:url(${font('HankenGrotesk-Regular')})}
@font-face{font-family:'HankenGrotesk-Medium';src:url(${font('HankenGrotesk-Medium')})}
@font-face{font-family:'HankenGrotesk-SemiBold';src:url(${font('HankenGrotesk-SemiBold')})}
html,body{margin:0;background:#EDF1F7;height:100%}#root{width:100vw;height:100vh}</style><div id=root></div><script src=app.js></script>`);
