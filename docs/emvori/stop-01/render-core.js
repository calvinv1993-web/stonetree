(function(root){
 function draw(ctx,images,w,h,focus,motion){
  const iw=1620,ih=971,scale=Math.max(w/iw,h/ih)*1.05;
  const sw=iw*scale,sh=ih*scale;
  const raw=w/2-focus*sw,baseX=Math.max(w-sw,Math.min(0,raw)),baseY=(h-sh)/2;
  ctx.clearRect(0,0,w,h);
  images.forEach((im,i)=>{const shift=motion*[0,4,9][i]*(w/1000);let x=Math.max(w-sw,Math.min(0,baseX+shift));ctx.drawImage(im,x,baseY,sw,sh)});
 }
 if(typeof module!=='undefined')module.exports={draw};else root.EMVORI_STOP01={draw};
})(typeof window==='undefined'?globalThis:window);
