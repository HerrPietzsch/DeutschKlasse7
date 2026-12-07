const slides=[...document.querySelectorAll('.slide')];
const controls=document.querySelector('#controls'),start=document.querySelector('#present');
let index=0,active=false,usedFullscreen=false;
function show(i){index=Math.max(0,Math.min(i,slides.length-1));slides.forEach((s,j)=>{s.hidden=j!==index;if(j===index)s.scrollTop=0});document.querySelector('#count').textContent=(index+1)+' / '+slides.length;document.querySelector('#prev').disabled=index===0;document.querySelector('#next').disabled=index===slides.length-1}
function stop(){if(!active)return;active=false;controls.dispatchEvent(new Event('endshow'));document.body.classList.remove('presenting');controls.hidden=true;slides.forEach(s=>s.hidden=false);if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});usedFullscreen=false;start.focus()}
start.onclick=()=>{active=true;document.body.classList.add('presenting');controls.hidden=false;show(0);document.querySelector('#next').focus();if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{})};
document.querySelector('#prev').onclick=()=>show(index-1);document.querySelector('#next').onclick=()=>show(index+1);document.querySelector('#exit').onclick=stop;
document.addEventListener('fullscreenchange',()=>{if(document.fullscreenElement)usedFullscreen=true;else if(usedFullscreen)stop()});
document.addEventListener('keydown',e=>{if(!active||document.querySelector('dialog[open]'))return;if(e.key==='Escape'){stop();return}if(e.target.matches('input,textarea,select'))return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(index+(e.key==='ArrowRight'?1:-1))}});

const material=document.querySelector('#material');
document.querySelectorAll('.material-open').forEach(button=>button.onclick=()=>material.showModal());
document.querySelector('#back-material').onclick=()=>material.close();
(() => {
  const noteDialog = document.createElement("dialog");
  noteDialog.className = "slide-notepad";
  noteDialog.setAttribute("aria-label", "Foliennotizen");
  noteDialog.innerHTML =
    '<div class="slide-notepad-head"><div><p>FOLIENNOTIZEN</p><h2 data-note-title></h2></div><button type="button" class="slide-notepad-close" data-note-close aria-label="Notizen schließen">×</button></div>' +
    '<p class="slide-notepad-hefter" data-note-prompt hidden></p>' +
    '<label class="slide-notepad-label" for="slideNoteArea">Deine Notizen</label>' +
    '<textarea id="slideNoteArea" data-note-area placeholder="Fragen, Antworten, Textbelege oder Gedanken …"></textarea>' +
    '<div class="slide-notepad-foot"><small>Wird automatisch in diesem Browser gespeichert.</small><button type="button" data-note-clear>Notizen löschen</button></div>';
  document.body.append(noteDialog);

  const titleNode = noteDialog.querySelector("[data-note-title]");
  const promptNode = noteDialog.querySelector("[data-note-prompt]");
  const area = noteDialog.querySelector("[data-note-area]");
  let activeKey = "";
  const saveNote = () => {
    try {
      if (area.value.trim()) localStorage.setItem(activeKey, area.value);
      else localStorage.removeItem(activeKey);
    } catch (error) {}
  };
  const openNotes = () => {
    const activeSlide = slides.find(slide => !slide.hidden) || slides[0];
    const index = Math.max(0, slides.indexOf(activeSlide));
    titleNode.textContent = activeSlide.querySelector("h1, h2, h3, strong")?.textContent.trim() || ("Folie " + (index + 1));
    const prompt = activeSlide.dataset.notebookTask || "";
    promptNode.hidden = !prompt;
    promptNode.textContent = prompt ? "HEFTERAUFTRAG · " + prompt + " Die ausführliche Schreibarbeit erledigst du im Hefter." : "";
    activeKey = "deutsch7-notiz:" + location.pathname + ":" + index;
    try { area.value = localStorage.getItem(activeKey) || ""; } catch (error) { area.value = ""; }
    noteDialog.showModal();
    area.focus();
  };
  area.addEventListener("input", saveNote);
  noteDialog.querySelector("[data-note-close]").addEventListener("click", () => noteDialog.close());
  noteDialog.querySelector("[data-note-clear]").addEventListener("click", () => {
    area.value = "";
    try { localStorage.removeItem(activeKey); } catch (error) {}
    area.focus();
  });

  const panel = document.createElement("aside");
  panel.className = "presentation-tool-panel";
  panel.hidden = true;
  panel.setAttribute("aria-label", "Präsentationswerkzeug");
  panel.innerHTML =
    '<header class="tool-panel-head"><strong data-panel-title></strong><button type="button" data-tool-close aria-label="Werkzeug schließen">×</button></header>' +
    '<section class="tool-panel-content" data-tool-content="clock" hidden><output class="toolbox-clock" data-live-clock>--:--:--</output><p>Aktuelle Uhrzeit</p></section>' +
    '<section class="tool-panel-content" data-tool-content="timer" hidden><div class="toolbox-row"><label for="toolTimerMinutes">Minuten</label><input id="toolTimerMinutes" data-timer-minutes type="number" min="1" max="120" value="5"></div><output class="toolbox-timer" data-timer-display>05:00</output><div class="toolbox-row"><button type="button" data-timer-start>Start</button><button type="button" data-timer-pause>Pause</button><button type="button" data-timer-reset>Zurücksetzen</button></div></section>' +
    '<section class="tool-panel-content" data-tool-content="wheel" hidden><label for="toolWheelNames">Namenliste · ein Name pro Zeile</label><textarea id="toolWheelNames" data-wheel-names rows="4" placeholder="Namen hier eintragen"></textarea><div class="wheel-wrap"><canvas data-wheel-canvas width="600" height="600" aria-label="Glücksrad"></canvas><span class="wheel-pointer" aria-hidden="true">▼</span></div><button type="button" data-wheel-spin>Glücksrad drehen</button><output class="wheel-result" data-wheel-result aria-live="polite"></output><small>Zum Start und beim Ergebnis erklingt ein kurzer Klick.</small></section>';
  const groupView = document.createElement("section");
  groupView.className = "tool-panel-content";
  groupView.dataset.toolContent = "groups";
  groupView.hidden = true;
  groupView.innerHTML = `
    <details open><summary>Namenliste</summary>
      <label for="groupNames">Ein Name pro Zeile</label>
      <textarea id="groupNames" rows="4"></textarea>
    </details>
    <div class="toolbox-row">
      <label for="groupCount">Anzahl der Gruppen</label>
      <input id="groupCount" type="number" min="2" max="20" value="4" required>
      <button type="button" data-save-group-names>Namenliste speichern</button>
      <button type="button" data-generate>Gruppen bilden</button>
    </div>
    <p class="group-save-status" data-group-save-status aria-live="polite"></p>
    <div class="group-results" aria-live="polite"></div>`;
  panel.append(groupView);

  const toolStyle = document.createElement("style");
  toolStyle.textContent = `
    .presentation-tool-panel[data-open-tool="wheel"]{width:min(900px,calc(100vw - 32px))}
    .presentation-tool-panel[data-open-tool="groups"]{width:min(1000px,calc(100vw - 32px))}
    .wheel-wrap{position:relative;width:min(600px,78vw);margin:18px auto}
    .wheel-wrap canvas{display:block;width:100%;height:auto;aspect-ratio:1;border-radius:50%}
    .wheel-pointer{position:absolute;z-index:1;top:-10px;left:50%;transform:translateX(-50%);font-size:clamp(28px,4vw,48px);line-height:1;color:#111;filter:drop-shadow(0 2px 2px #fff)}
    .group-results{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,195px),1fr));gap:12px;margin-top:14px}
    .group-results article{padding:12px 16px;border-radius:12px;background:#d9efe6;overflow-wrap:anywhere;font:600 1.2rem/1.5 system-ui}
    .group-results article:nth-child(even){background:#ffedb6}
    .group-results h3{font-size:1.2rem;margin:0 0 .45rem}
    .group-save-status{min-height:1.4em;font-weight:700;color:#236747}
  `;
  document.head.append(toolStyle);
  document.body.append(panel);
  const panelTitle = panel.querySelector("[data-panel-title]");
  const panelContents = Array.from(panel.querySelectorAll("[data-tool-content]"));
  const toolButtons = new Map();
  const closePanel = () => {
    panel.hidden = true;
    toolButtons.forEach(button => button.setAttribute("aria-expanded", "false"));
  };
  const openTool = (name, label, button) => {
    if (!panel.hidden && panel.dataset.openTool === name) { closePanel(); return; }
    panel.hidden = false;
    panel.dataset.openTool = name;
    panelTitle.textContent = name === "groups" ? "Gruppengenerator" : label;
    if (name === "groups") {
      groupNames.value = namesField.value;
      groupNames.readOnly = wheelBusy;
    }
    panelContents.forEach(section => { section.hidden = section.dataset.toolContent !== name; });
    toolButtons.forEach(item => item.setAttribute("aria-expanded", String(item === button)));
  };
  panel.querySelector("[data-tool-close]").addEventListener("click", closePanel);

  const specs = [
    { name:"clock", label:"Uhr", icon:"◷" },
    { name:"timer", label:"Timer", icon:"⏱" },
    { name:"notes", label:"Notizen", icon:"✎" },
    { name:"wheel", label:"Glücksrad", icon:"◉" },
    { name:"groups", label:"Gruppengenerator", icon:"▦" }
  ];
  const exitButton = controls.querySelector("#exit");
  if (exitButton) { exitButton.textContent = "Beenden"; exitButton.setAttribute("aria-label", "Präsentation beenden"); }
  specs.forEach(spec => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "tool-launch";
    button.dataset.tool = spec.name;
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-label", spec.label);
    button.title = spec.label;
    button.innerHTML = '<span aria-hidden="true">' + spec.icon + '</span><span>' + spec.label + '</span>';
    controls.insertBefore(button, exitButton);
    toolButtons.set(spec.name, button);
    button.addEventListener("click", () => {
      if (spec.name === "notes") { closePanel(); openNotes(); }
      else openTool(spec.name, spec.label, button);
    });
  });

  const clock = panel.querySelector("[data-live-clock]");
  const clockTick = () => { clock.textContent = new Intl.DateTimeFormat("de-DE", { hour:"2-digit", minute:"2-digit", second:"2-digit" }).format(new Date()); };
  clockTick();
  window.setInterval(clockTick, 1000);

  const minutesInput = panel.querySelector("[data-timer-minutes]");
  const timerDisplay = panel.querySelector("[data-timer-display]");
  let timerRemaining = 300;
  let timerInterval = null;
  const paintTimer = () => {
    timerDisplay.textContent = String(Math.floor(timerRemaining / 60)).padStart(2, "0") + ":" + String(timerRemaining % 60).padStart(2, "0");
    timerDisplay.classList.toggle("is-finished", timerRemaining === 0);
  };
  const resetTimer = () => {
    window.clearInterval(timerInterval);
    timerInterval = null;
    timerRemaining = Math.max(1, Math.min(120, Math.round(Number(minutesInput.value)) || 5)) * 60;
    paintTimer();
  };
  minutesInput.addEventListener("change", resetTimer);
  panel.querySelector("[data-timer-start]").addEventListener("click", () => {
    enableSound();
    if (timerInterval || timerRemaining <= 0) return;
    timerInterval = window.setInterval(() => {
      timerRemaining = Math.max(0, timerRemaining - 1);
      paintTimer();
      if (timerRemaining === 0) { window.clearInterval(timerInterval); timerInterval = null; playToolTone("finish"); }
    }, 1000);
  });
  panel.querySelector("[data-timer-pause]").addEventListener("click", () => { window.clearInterval(timerInterval); timerInterval = null; });
  panel.querySelector("[data-timer-reset]").addEventListener("click", resetTimer);
  paintTimer();

  const namesField = panel.querySelector("[data-wheel-names]");
  const groupNames = groupView.querySelector("#groupNames");
  const countInput = groupView.querySelector("#groupCount");
  const results = groupView.querySelector(".group-results");
  const saveStatus = groupView.querySelector("[data-group-save-status]");
  groupView.querySelector("[data-save-group-names]").addEventListener("click", () => {
    try { localStorage.setItem("deutsch7-rad", groupNames.value); saveStatus.textContent = "Namenliste wurde gespeichert."; }
    catch (error) { saveStatus.textContent = "Speichern ist in diesem Browser nicht verfügbar."; }
  });
  const editor = groupView.querySelector("details");
  groupNames.addEventListener("input", () => {
    namesField.value = groupNames.value;
    namesField.dispatchEvent(new Event("input"));
  });
  namesField.addEventListener("input", () => {
    results.replaceChildren();
    editor.open = true;
  });
  countInput.addEventListener("input", () => results.replaceChildren());
  groupView.querySelector("[data-generate]").addEventListener("click", () => {
    if (!countInput.reportValidity()) return;
    const names = wheelNames();
    if (names.length < 2) {
      results.textContent = "Trage mindestens zwei Namen ein.";
      editor.open = true;
      return;
    }
    const count = Math.min(countInput.valueAsNumber, names.length);
    countInput.value = count;
    for (let i = names.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [names[i], names[j]] = [names[j], names[i]];
    }
    const cards = Array.from({length: count}, (_, index) => {
      const card = document.createElement("article");
      const heading = document.createElement("h3");
      heading.textContent = "Gruppe " + (index + 1);
      card.append(heading);
      return card;
    });
    names.forEach((name, index) => {
      const member = document.createElement("div");
      member.textContent = name;
      cards[index % count].append(member);
    });
    editor.open = false;
    results.replaceChildren(...cards);
  });
  const canvas = panel.querySelector("[data-wheel-canvas]");
  const ctx = canvas.getContext("2d");
  const result = panel.querySelector("[data-wheel-result]");
  const spinButton = panel.querySelector("[data-wheel-spin]");
  const palette = ["#ffda82","#ffaf94","#a7dfc9","#a7cdfa","#dcc4ff"];
  let wheelAngle = 0;
  let wheelBusy = false;
  try { namesField.value = localStorage.getItem("deutsch7-rad") || ""; } catch (error) {}
  const wheelNames = () => namesField.value.split(/\r?\n/).map(name => name.trim()).filter(Boolean);
  const drawWheel = () => {
    const list = wheelNames();
    ctx.clearRect(0,0,600,600);
    if (!list.length) {
      ctx.beginPath(); ctx.arc(300,300,288,0,Math.PI*2); ctx.fillStyle="#eee"; ctx.fill();
      ctx.fillStyle="#111"; ctx.font="800 18px Montserrat, sans-serif"; ctx.textAlign="center"; ctx.fillText("Namen eintragen",300,312); return;
    }
    const arc = Math.PI*2/list.length;
    list.forEach((name,index) => {
      const start = -Math.PI/2 + index*arc;
      ctx.beginPath(); ctx.moveTo(300,300); ctx.arc(300,300,288,start,start+arc); ctx.closePath();
      ctx.fillStyle = palette[index%palette.length]; ctx.fill();
      ctx.strokeStyle="#fff"; ctx.lineWidth=2; ctx.stroke();
      ctx.save(); ctx.translate(300,300); ctx.rotate(start+arc/2);
      ctx.textAlign="right"; ctx.textBaseline="middle";
      ctx.fillStyle = palette[index%palette.length]==="#111111" ? "#fff" : "#111";
      ctx.font = "800 " + Math.max(18,Math.min(30,300/list.length)) + "px Montserrat, sans-serif";
      ctx.fillText(name.slice(0,20),260,0); ctx.restore();
    });
    ctx.beginPath(); ctx.arc(300,300,38,0,Math.PI*2); ctx.fillStyle="#fff"; ctx.fill(); ctx.strokeStyle="#111"; ctx.lineWidth=3; ctx.stroke();
  };
  namesField.addEventListener("input", () => {
    try { localStorage.setItem("deutsch7-rad", namesField.value); } catch (error) {}
    result.textContent = "";
    drawWheel();
  });
  drawWheel();
  spinButton.addEventListener("click", () => {
    const list = wheelNames();
    if (wheelBusy || !list.length) { if (!list.length) { result.textContent = "Trage zuerst Namen ein."; namesField.focus(); } return; }
    namesField.disabled = true; wheelBusy = true; result.textContent = ""; playToolTone("spin");
    const picked = Math.floor(Math.random()*list.length);
    const arc = Math.PI*2/list.length;
    const targetAngle = ((-((picked+.5)*arc) % (Math.PI*2)) + Math.PI*2) % (Math.PI*2);
    wheelAngle += Math.PI*2*6 + ((targetAngle - (wheelAngle % (Math.PI*2)) + Math.PI*2) % (Math.PI*2));
    canvas.style.transition = "transform 4.2s cubic-bezier(.12,.72,.15,1)";
    canvas.style.transform = "rotate(" + wheelAngle + "rad)";
    window.setTimeout(() => { result.textContent = "Ausgewählt: " + list[picked]; groupNames.readOnly = false; namesField.disabled = false; wheelBusy = false; playToolTone("winner"); }, 4300);
  });


  controls.addEventListener("endshow", () => {
    closePanel();
    noteDialog.close();
    clearInterval(timerInterval);
    timerInterval = null;
  });
  let audio;
  function enableSound() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    audio ??= new Context();
    if (audio.state === "suspended") audio.resume().catch(() => {});
  }
  function playToolTone(kind) {
    enableSound();
    if (!audio) return;
    const length = kind === "spin" ? 0.045 : 0.2;
    const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * length), audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() - 0.5) * 0.6 * (1 - i / data.length) ** 4;
    }
    const click = audio.createBufferSource();
    click.buffer = buffer;
    click.connect(audio.destination);
    click.start();
  }
})();