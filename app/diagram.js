// Only the sandbox receives diagram source. The application displays the result as an image.
window.addEventListener('message',async event=>{
  if(event.source!==parent||!event.ports[0])return;
  const port=event.ports[0];
  const {sources,dark}=event.data;
  const engine=window.mermaid;
  engine.initialize({startOnLoad:false,securityLevel:'strict',suppressErrorRendering:true,
    theme:dark?'dark':'default',fontFamily:'Segoe UI, sans-serif',htmlLabels:false,
    flowchart:{htmlLabels:false},maxTextSize:50000,maxEdges:500});
  for(const [index,source] of sources.entries()){
    try{
      // A document must not change the renderer configuration.
      if(source.length>50000||/^\s*(?:---|%%\s*\{)/m.test(source))throw Error();
      const {svg}=await engine.render('diagram-'+index,source);
      const viewBox=svg.match(/\bviewBox="([^"]+)"/)?.[1].trim().split(/\s+/).map(Number);
      port.postMessage({index,svg,width:viewBox?.[2],height:viewBox?.[3]});
    }catch{
      port.postMessage({index});
    }
  }
  port.close();
},{once:true});
