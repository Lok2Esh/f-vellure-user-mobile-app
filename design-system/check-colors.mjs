
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
const color=/^(?:#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})|rgba?\([\d\s,.%/+%-]+\))$/i;
const violations=[];
for(const dir of ['app','components','constants','services'])for(const rel of fs.readdirSync(dir,{recursive:true})){
 if(!/\.tsx?$/.test(rel)||rel.endsWith('.d.ts'))continue;
 const file=path.join(dir,rel),source=fs.readFileSync(file,'utf8');
 const root=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true,rel.endsWith('.tsx')?ts.ScriptKind.TSX:ts.ScriptKind.TS);
 function visit(node){
  if((ts.isStringLiteral(node)||ts.isNoSubstitutionTemplateLiteral(node))&&color.test(node.text.trim())){
   const parent=node.parent;
   if(!(ts.isLiteralTypeNode(parent)||(parent.name===node&&!ts.isJsxAttribute(parent))||ts.isImportDeclaration(parent)||ts.isExportDeclaration(parent)||ts.isExternalModuleReference(parent))){
    violations.push(file+':'+(root.getLineAndCharacterOfPosition(node.getStart()).line+1)+' uses a raw color');
   }
  }
  ts.forEachChild(node,visit);
 }
 visit(root);
}
if(violations.length){console.error(violations.join('\n'));process.exitCode=1}
else console.log('No raw color literals in customer application, components, constants, or services.');

