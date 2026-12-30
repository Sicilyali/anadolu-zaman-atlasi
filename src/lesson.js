// Classroom snapshot. The scale and compass remain interactive map controls.
export function snapshot(api,title,notes){
 api.draw();
 const output=document.createElement('canvas'),scene=document.getElementById('scene');
 const w=output.width=scene.width, h=scene.height;
 const size=Math.max(12,Math.round(w/88)),pad=size*1.2;
 const g=output.getContext('2d');
 g.font=size+'px sans-serif';
 const lines=[];
 for(const note of notes.filter(Boolean)){
   let line='';
   for(const word of note.split(/\s+/)){
     if(line&&g.measureText(line+' '+word).width>w-2*pad){lines.push(line);line=''}
     line+=(line?' ':'')+word;
   }
   if(line)lines.push(line);
 }
 output.height=h+Math.ceil((lines.length+3)*size*1.4);
 g.fillStyle='#faf9f5';g.fillRect(0,0,w,output.height);
 g.drawImage(scene,0,0);g.drawImage(document.getElementById('labels'),0,0,w,h);
 g.fillStyle='#283735';g.font='bold '+size*1.2+'px Georgia';
 g.fillText(title,pad,h+2*size,w-2*pad);
 g.font=size+'px sans-serif';
 lines.forEach((line,i)=>g.fillText(line,pad,h+(3.6+1.4*i)*size,w-2*pad));
 output.toBlob(blob=>{
   if(!blob)return;
   const a=document.createElement('a');
   a.download='Anatolia-V'+(document.querySelector('meta[name="atlas-version"]')?.content||'20.11')+'.png';a.href=URL.createObjectURL(blob);a.click();
   setTimeout(()=>URL.revokeObjectURL(a.href),15000);
 });
}
