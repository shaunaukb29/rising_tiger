(()=>{
  const cfg=window.NOIZORA_CONFIG||{};
  const map={washer:cfg.washerUrl||"",aircon:cfg.airConditionerUrl||""};
  const labels={washer:"washing machine",aircon:"air conditioner"};
  const frame=document.querySelector("#tool-frame");
  const status=document.querySelector("#tool-status");
  const buttons=[...document.querySelectorAll("[data-appliance]")];
  const directLinks=[...document.querySelectorAll("[data-select-appliance]")];
  if(!frame||!status)return;
  const params=new URLSearchParams(location.search);
  const defaultAppliance=document.body.dataset.defaultAppliance||"";
  let loadTimer=null;

  // These events intentionally contain no audio, filename, result text or other submitted content.
  // GTM can forward them to GA4 using matching Custom Event triggers.
  function track(eventName,details={}){
    window.dataLayer=window.dataLayer||[];
    window.dataLayer.push({
      event:eventName,
      page_path:location.pathname,
      ...details
    });
  }

  function getEmbedUrl(url){
    const embedUrl=new URL(url,location.href);
    if(embedUrl.hostname.endsWith("streamlit.app")){
      embedUrl.searchParams.set("embed","true");
    }
    return embedUrl.toString();
  }

  function setStatus(title,description,url,key){
    status.replaceChildren();
    const strong=document.createElement("strong");
    strong.textContent=title;
    const copy=document.createElement("span");
    copy.textContent=description;
    status.append(strong,copy);
    if(url){
      const link=document.createElement("a");
      link.href=url;
      link.target="_blank";
      link.rel="noopener noreferrer";
      link.textContent="Open the "+labels[key]+" tool in a new tab";
      status.append(link);
    }
    status.hidden=false;
  }

  function choose(key,source="selector"){
    if(!Object.prototype.hasOwnProperty.call(map,key))return;
    buttons.forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.appliance===key)));
    track("noizora_tool_select",{appliance:key,selection_source:source});

    const url=map[key];
    if(loadTimer)window.clearTimeout(loadTimer);
    frame.onload=null;
    frame.dataset.loading="";
    frame.title=labels[key].charAt(0).toUpperCase()+labels[key].slice(1)+" diagnostic workspace";
    const next=new URL(location.href);
    next.searchParams.set("appliance",key);
    history.replaceState({}, "", next);

    if(!url){
      frame.removeAttribute("src");
      frame.removeAttribute("data-url");
      frame.hidden=true;
      frame.style.height="";
      frame.style.visibility="";
      track("noizora_workspace_not_configured",{appliance:key});
      setStatus("Tool connection pending","The "+labels[key]+" workspace has not been connected yet.",null,key);
      return;
    }

    const embedUrl=getEmbedUrl(url);
    if(frame.dataset.url===embedUrl&&frame.dataset.loaded===embedUrl){
      frame.hidden=false;
      frame.style.height="";
      frame.style.visibility="";
      status.hidden=true;
      return;
    }

    frame.hidden=false;
    frame.style.height="0px";
    frame.style.visibility="hidden";
    frame.dataset.url=embedUrl;
    frame.dataset.loading=embedUrl;
    frame.dataset.loaded="";
    track("noizora_workspace_load_start",{appliance:key,embed_mode:"streamlit"});
    setStatus("Loading the "+labels[key]+" workspace","The selected tool is hosted separately and may take a few moments to start.",url,key);

    frame.onload=()=>{
      if(frame.dataset.loading!==embedUrl)return;
      if(loadTimer)window.clearTimeout(loadTimer);
      frame.dataset.loading="";
      frame.dataset.loaded=embedUrl;
      frame.style.height="";
      frame.style.visibility="";
      frame.hidden=false;
      status.hidden=true;
      // This is the iframe document's load event, not proof a user submitted audio or received a result.
      track("noizora_workspace_document_loaded",{appliance:key});
    };

    frame.src=embedUrl;
    loadTimer=window.setTimeout(()=>{
      if(frame.dataset.loading!==embedUrl||frame.dataset.loaded===embedUrl)return;
      frame.style.height="0px";
      frame.style.visibility="hidden";
      frame.hidden=true;
      track("noizora_workspace_load_timeout",{appliance:key,timeout_seconds:25});
      setStatus("The workspace is taking longer than expected","Try opening the diagnostic application directly in a new tab.",url,key);
    },25000);
  }

  buttons.forEach(button=>button.addEventListener("click",()=>choose(button.dataset.appliance,"selector")));
  directLinks.forEach(link=>link.addEventListener("click",()=>{
    const key=link.dataset.selectAppliance;
    if(!Object.prototype.hasOwnProperty.call(map,key))return;
    track("noizora_diagnostic_cta_click",{appliance:key,cta_location:"homepage_hero"});
    choose(key,"homepage_hero");
  }));

  status.addEventListener("click",event=>{
    const link=event.target.closest("a");
    if(!link)return;
    track("noizora_external_tool_open",{appliance:frame.title.toLowerCase().includes("air conditioner")?"aircon":"washer"});
  });

  const requested=params.get("appliance");
  const initial=Object.prototype.hasOwnProperty.call(map,requested)?requested:defaultAppliance;
  if(initial&&Object.prototype.hasOwnProperty.call(map,initial)){
    choose(initial,requested?"deep_link":"page_default");
  }else{
    buttons.forEach(button=>button.setAttribute("aria-pressed","false"));
    frame.removeAttribute("src");
    frame.hidden=true;
    setStatus("Choose an appliance","Select a washing machine or air conditioner to open its dedicated workspace, or use the direct options above.",null,"washer");
  }
})();