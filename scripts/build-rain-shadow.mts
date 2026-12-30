import {build} from 'esbuild';
import {readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
const target=path.join(root,'examples','rain-shadow-renderer.js');
const licenseTarget=path.join(root,'examples','three-LICENSE.txt');
const result=await build({absWorkingDir:root,entryPoints:['examples/rain-shadow-three.js'],bundle:true,format:'iife',platform:'browser',target:'es2022',minify:true,write:false,legalComments:'inline',banner:{js:'/* Locally bundled Three.js r188 (MIT). See three-LICENSE.txt. Built from rain-shadow-three.js; do not hand edit. */'}});
const content=result.outputFiles[0].text.replace(/\r\n/g,'\n');
const license=(await readFile(path.join(root,'node_modules','three','LICENSE'),'utf8')).replace(/\r\n/g,'\n');
if(process.argv.includes('--check')){
 for(const [file,expected] of [[target,content],[licenseTarget,license]])if((await readFile(file,'utf8')).replace(/\r\n/g,'\n')!==expected)throw Error('Generated file is stale: '+file);
}else{await writeFile(target,content);await writeFile(licenseTarget,license);}
