(()=>{
  const cfg=window.NOIZORA_CONFIG||{};
  const map={washer:cfg.washerUrl||"",aircon:cfg.airConditionerUrl||""};
  const labels={washer:"washing machine",aircon:"air conditioner"};
  const frame=document.querySelector("#tool-frame");
  const status=document.querySelector("#tool-status");
  const buttons=[...document.querySelectorAll("[data-appliance]")];
  if(!frame||!status)return;
  const params=new URLSearchParams(location.search);
  const defaultAppliance=document.body.dataset.defaultAppliance||"";
  let loadTimer=null;

  function setStatus(title,description,url,key){
    status.replaceChildren();
    const strong=document.createElement("strong");
    strong.textContent=title;
    const copy=document.createElement("span");
    copy.textContent=description;
    status.append(strong,copy);
    if(url){
      const link=document.createElement("a");
      link.href=url;link.target="_blank";link.rel="noopener noreferrer";
      link.textContent="Open the "+labels[key]+" tool in a new tab";
      status.append(link);
    }
    status.hidden=false;
  }

  function choose(key){
    if(!Object.prototype.hasOwnProperty.call(map,key))return;
    buttons.forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.appliance===key)));
    const url=map[key];
    if(loadTimer)window.clearTimeout(loadTimer);
    frame.onload=null;frame.dataset.loading="";
    frame.title=labels[key].charAt(0).toUpperCase()+labels[key].slice(1)+" diagnostic workspace";
    const next=new URL(location.href);
    next.searchParams.set("appliance",key);
    history.replaceState({},"",next);

    if(!url){
      frame.removeAttribute("src");frame.removeAttribute("data-url");
      frame.hidden=true;frame.style.height="";frame.style.visibility="";
      setStatus("Tool connection pending","The "+labels[key]+" workspace has not been connected yet.",null,key);
      return;
    }
    if(frame.dataset.url===url&&frame.dataset.loaded===url){
      frame.hidden=false;frame.style.height="";frame.style.visibility="";
      status.hidden=true;return;
    }

    frame.hidden=false;frame.style.height="0px";frame.style.visibility="hidden";
    frame.dataset.url=url;frame.dataset.loading=url;frame.dataset.loaded="";
    setStatus("Loading the "+labels[key]+" workspace","The selected tool is hosted separately and may take a few moments to start.",url,key);
    frame.onload=()=>{
      if(frame.dataset.loading!==url)return;
      if(loadTimer)window.clearTimeout(loadTimer);
      frame.dataset.loading="";frame.dataset.loaded=url;
      frame.style.height="";frame.style.visibility="";frame.hidden=false;status.hidden=true;
    };
    frame.src=url;
    loadTimer=window.setTimeout(()=>{
      if(frame.dataset.loading!==url||frame.dataset.loaded===url)return;
      frame.style.height="0px";frame.style.visibility="hidden";frame.hidden=true;
      setStatus("The workspace is taking longer than expected","Try opening the diagnostic application directly in a new tab.",url,key);
    },25000);
  }

  buttons.forEach(button=>button.addEventListener("click",()=>choose(button.dataset.appliance)));
  const requested=params.get("appliance");
  const initial=Object.prototype.hasOwnProperty.call(map,requested)?requested:defaultAppliance;
  if(initial&&Object.prototype.hasOwnProperty.call(map,initial))choose(initial);
  else{
    buttons.forEach(button=>button.setAttribute("aria-pressed","false"));
    frame.removeAttribute("src");frame.hidden=true;
    setStatus("Choose an appliance","Select a washing machine or air conditioner to open its dedicated workspace.",null,"washer");
  }
})();