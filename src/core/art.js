const cast14=makeFolio14("assets/images/portraits.jpg");
const art13=["assets/images/workshops.jpg","assets/images/tea.jpg","assets/images/silks.jpg"].map((src,i)=>{
      const image=new Image();image.src=src;
      document.documentElement.style.setProperty('--art13-'+i,'url("'+image.src+'")');
      return image
    });
    function texture13(ctx,n,x,y,w,h){
      const img=art13[2],a=img.naturalWidth/2,b=img.naturalHeight/2;
      if(!a||!b||!img.complete)return false;
      ctx.drawImage(img,(n%2)*a+4,Math.floor(n/2)*b+5,a-8,b-10,x,y,w,h);return true
    }
    const tea13=makeTea13(Mr);
