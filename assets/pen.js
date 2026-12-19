const g=document.querySelector('canvas').getContext('2d',{alpha:false,willReadFrequently:true}),tau=2*Math.PI,cl=x=>Math.max(0,Math.min(1,x)),ease=x=>cl(x)**2*(3-2*cl(x)),mix=(a,b,t)=>a+(b-a)*t;
const sans='"Helvetica Neue",Arial,sans-serif',hand='"Chalkboard SE","Comic Sans MS",sans-serif',mono='Menlo,monospace',arab='"Geeza Pro",Tahoma,sans-serif';
function local(f){g.save();f();g.restore()}
function line(x,y,X,Y,c,w=3,p=1,d=[]){if(p<=0)return;g.strokeStyle=c;g.lineWidth=w;g.setLineDash(d);g.beginPath();g.moveTo(x,y);g.lineTo(mix(x,X,p),mix(y,Y,p));g.stroke();g.setLineDash([])}
function rect(x,y,w,h,c,r=0,s,l=2){if(w<=0||h<=0)return;g.beginPath();g.roundRect(x,y,w,h,r);fill(c,s,l)}
function fill(c,s,l){if(c){g.fillStyle=c;g.fill()}if(s){g.lineWidth=l;g.strokeStyle=s;g.stroke()}}
function circle(x,y,r,c,s,l=2){if(r<=0)return;g.beginPath();g.arc(x,y,r,0,tau);fill(c,s,l)}
function txt(str,x,y,size,c,align='center',max=1500,f=sans,b=700){g.font=b+' '+size+'px '+f;g.fillStyle=c;g.textBaseline='middle';g.textAlign=align;g.direction=f===arab?'rtl':'ltr';g.fillText(str,x,y,max)}
function ar(t,x,y,z,c,m=700,a='center'){txt(t,x,y,z,c,a,m,arab,650)}
function poly(pts,c){g.beginPath();for(let [x,y] of pts)g.lineTo(x,y);g.closePath();fill(c)}
function tip(x,y,a,c,r){local(()=>{g.translate(x,y);g.rotate(a);poly([[0,0],[-r,r*.52],[-r*.76,0],[-r,-r*.52]],c)})}
function blend(a,b,t){return a.map((x,i)=>mix(x,b[i],t))}
function geom(pos,key,j,rad=47){
 let [x,y]=pos[key[0]],[X,Y]=pos[key[1]],L=Math.hypot(X-x,Y-y),c=(X-x)/L,d=(Y-y)/L,bias=j&&['yt','ty','zx','xz'].includes(key)?24:0,cut=Math.sqrt(rad*rad-bias*bias);
 let a=x+c*cut-d*bias,b=y+d*cut+c*bias,f=X-c*cut-d*bias,h=Y-d*cut+c*bias;
 let side=bias?1:-1,shift=bias?34:0;
 return {a,b,f,h,x:(a+f)/2-d*side*shift,y:(b+h)/2+c*side*shift,ang:Math.atan2(d,c)}
}
function marker(x,y,angle=-.78){
 local(()=>{g.translate(x,y);g.rotate(angle);poly([[0,0],[25,-12],[25,12]],pen);rect(22,-12,98,24,'#f5b348',7,pen,3);rect(94,-12,12,24,pen,1);line(32,-5,86,-5,'#ffecc7',4)})
}
function oval(x,y,r,col,p=1){
 g.strokeStyle=col;g.lineWidth=5;g.beginPath();g.ellipse(x,y,r,r*.925,-.18,-.76,-.76+6.55*p);g.stroke()
}
const paper='#fffdf6',pen='#122d50',lit='#1354c6',ok='#017859',no='#b5342a',light='#91a6bc',high='#ffdf60',grape='#5031a3',lilac='#e9e3fb',mint='#dbf4e6',ser='Georgia,serif';
function litText(s,x,y,size,c=lit,max=1000,f=hand){txt(s,x,y,size,c,"center",max,f)}
