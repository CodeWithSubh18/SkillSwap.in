(() => {
  "use strict";
  const STORE_KEY = "skillswap_v1_data";
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const now = () => new Date();
  const iso = d => new Date(d).toISOString();
  const localDateTimeValue = d => {
    const date = new Date(d);
    const pad = n => String(n).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  };
  const fmt = d => new Date(d).toLocaleString([], {month:"short",day:"numeric",year:"numeric",hour:"numeric",minute:"2-digit"});
  const dateBits = d => ({day:new Date(d).getDate(),month:new Date(d).toLocaleString([],{month:"short"})});
  const uid = prefix => prefix + "-" + Math.random().toString(36).slice(2,7).toUpperCase() + Date.now().toString(36).slice(-4).toUpperCase();
  const members = [
    {id:"m1",name:"Aarav Sharma",initials:"AS"},
    {id:"m2",name:"Priya Verma",initials:"PV"},
    {id:"m3",name:"Kabir Khan",initials:"KK"},
    {id:"m4",name:"Meera Iyer",initials:"MI"}
  ];
  const futureSlot = (days,hour) => { const d=new Date(); d.setDate(d.getDate()+days); d.setHours(hour,0,0,0); return iso(d); };
  const seedOffers = [
    ["JavaScript Fundamentals","Priya Verma","m2","Technology","Beginner",60,3,4.9,18],
    ["UI/UX Design Basics","Meera Iyer","m4","Design","Beginner",60,3,4.8,12],
    ["Python for Everyone","Kabir Khan","m3","Technology","Intermediate",60,4,4.9,21],
    ["Spoken English Practice","Aarav Sharma","m1","Languages","Beginner",30,2,4.7,15],
    ["Guitar: First Chords","Meera Iyer","m4","Music","Beginner",30,2,4.8,9],
    ["Excel & Data Analysis","Priya Verma","m2","Business","Intermediate",60,4,4.6,11],
    ["Public Speaking","Kabir Khan","m3","Business","Advanced",30,3,4.7,8],
    ["Figma Prototyping","Aarav Sharma","m1","Design","Intermediate",60,4,4.9,14],
    ["Calculus Made Easy","Meera Iyer","m4","Academics","Advanced",60,5,4.8,7],
    ["Creative Writing","Priya Verma","m2","Creative","Intermediate",30,2,4.5,6],
    ["SQL & Databases","Kabir Khan","m3","Technology","Intermediate",60,4,4.9,16],
    ["French Conversation","Aarav Sharma","m1","Languages","Beginner",30,2,4.6,10]
  ];
  function createInitialState(){
    const offers = seedOffers.map((x,i)=>({id:"offer"+(i+1),title:x[0],mentor:x[1],mentorId:x[2],category:x[3],level:x[4],duration:x[5],cost:x[6],rating:x[7],ratingCount:x[8],ratings:[],slots:[futureSlot(1+(i%5),10+(i%6)),futureSlot(2+(i%4),14+(i%4)),futureSlot(4+(i%3),11+(i%5))]}));
    const wallets={}; members.forEach(m=>wallets[m.id]={balance:10,ledger:[]});
    return {members,offers,bookings:[],wallets,currentMember:"m1"};
  }
  let state;
  try { state=JSON.parse(localStorage.getItem(STORE_KEY)) || createInitialState(); } catch { state=createInitialState(); }
  if(!state.wallets || !state.offers || !state.members) state=createInitialState();
  let selectedOffer=null, sessionFilter="all";
  const current=()=>state.members.find(m=>m.id===state.currentMember);
  const wallet=id=>state.wallets[id];
  const save=()=>localStorage.setItem(STORE_KEY,JSON.stringify(state));
  const toast=(message,type="")=>{const el=document.createElement("div");el.className="toast "+type;el.textContent=message;$("#toastRegion").append(el);setTimeout(()=>el.remove(),3400);};
  const activeFor=id=>state.bookings.filter(b=>b.learnerId===id&&b.status==="Booked");
  const bookedSlot=(offerId,slot)=>state.bookings.some(b=>b.offerId===offerId&&b.slot===slot&&b.status==="Booked");
  const getOffer=id=>state.offers.find(o=>o.id===id);
  const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function renderStats(){
    const w=wallet(state.currentMember);$("#statBalance").innerHTML=`${w.balance} <small>credits</small>`;$("#walletBalance").innerHTML=`${w.balance} <small>credits</small>`;
    $("#statBookings").innerHTML=`${activeFor(state.currentMember).length} <small>/ 3</small>`;
    $("#statOffers").innerHTML=`${state.offers.length} <small>offers</small>`;
    $("#topAvatar").textContent=current().initials;
  }
  function renderMarketplace(){
    const query=$("#searchInput").value.trim().toLowerCase(),cat=$("#categoryFilter").value,level=$("#levelFilter").value,sort=$("#sortSelect").value;
    let offers=state.offers.filter(o=>(o.title+" "+o.mentor).toLowerCase().includes(query)&&(!cat||o.category===cat)&&(!level||o.level===level));
    if(sort==="cost-asc")offers.sort((a,b)=>a.cost-b.cost);if(sort==="cost-desc")offers.sort((a,b)=>b.cost-a.cost);if(sort==="rating")offers.sort((a,b)=>b.rating-a.rating);
    $("#resultsCount").textContent=`${offers.length} skill${offers.length===1?"":"s"} available`;
    $("#offerGrid").innerHTML=offers.map(o=>{
      const open=o.slots.filter(s=>new Date(s)>now()&&!bookedSlot(o.id,s)).length;
      const own=o.mentorId===state.currentMember,full=open===0;
      return `<article class="offer-card"><div class="offer-top"><span class="category-pill ${escapeHTML(o.category)}">${escapeHTML(o.category)}</span><span class="rating">★ ${Number(o.rating).toFixed(1)} <span style="color:#aaa">(${o.ratingCount})</span></span></div><h3>${escapeHTML(o.title)}</h3><div class="mentor-line"><span class="mentor-avatar">${escapeHTML(o.mentor.split(" ").map(n=>n[0]).join("").slice(0,2))}</span> ${escapeHTML(o.mentor)}</div><div class="offer-meta"><span>◷ ${o.duration} min</span><span>◉ ${escapeHTML(o.level)}</span></div><div class="offer-bottom"><div class="price">${o.cost} <small>credits</small></div><span class="slot-count ${full?"full":""}">${full?"Fully Booked":open+" open slots"}</span></div><button class="book-btn" data-book="${o.id}" ${own||full?"disabled":""}>${own?"Your offer":full?"Fully booked":"Book a session →"}</button></article>`;
    }).join("");
    $("#marketEmpty").classList.toggle("hidden",offers.length!==0);
  }
  function populateCategories(){
    const cats=[...new Set(state.offers.map(o=>o.category))].sort();$("#categoryFilter").innerHTML='<option value="">All categories</option>'+cats.map(c=>`<option>${escapeHTML(c)}</option>`).join("");
  }
  function renderLedger(){
    const rows=wallet(state.currentMember).ledger.slice().sort((a,b)=>new Date(b.date)-new Date(a.date));
    $("#ledgerCount").textContent=`${rows.length} transaction${rows.length===1?"":"s"}`;
    $("#ledgerBody").innerHTML=rows.map(t=>`<tr><td>${escapeHTML(t.type)}</td><td>${escapeHTML(t.session||"—")}</td><td>${fmt(t.date)}</td><td class="${t.amount>=0?"amount-positive":"amount-negative"}">${t.amount>0?"+":""}${t.amount} credits</td></tr>`).join("");
    $("#ledgerEmpty").classList.toggle("hidden",rows.length>0);
  }
  function renderSessions(){
    let list=state.bookings.filter(b=>b.learnerId===state.currentMember);
    if(sessionFilter!=="all")list=list.filter(b=>b.status===sessionFilter);
    list.sort((a,b)=>new Date(a.slot)-new Date(b.slot));
    $("#sessionList").innerHTML=list.map(b=>{
      const o=getOffer(b.offerId)||{title:b.title,mentor:b.mentor,duration:b.duration,cost:b.cost};
      const bits=dateBits(b.slot),canCancel=b.status==="Booked",canRate=b.status==="Completed"&&!b.rating;
      return `<article class="session-card"><div class="session-date"><b>${bits.day}</b><span>${bits.month}</span></div><div class="session-main"><h3>${escapeHTML(o.title)}</h3><p>with ${escapeHTML(b.mentor)} · ${fmt(b.slot)} · ${o.duration} min · ${b.cost} credits</p><div class="session-id">Booking ID: ${b.id}</div></div><span class="status-pill ${b.status}">${b.status}</span><div class="session-actions">${canCancel?`<button class="small-btn danger" data-cancel="${b.id}">Cancel</button>`:""}${canRate?`<select class="rate-select" data-rate="${b.id}" aria-label="Rate session"><option value="">Rate ★</option><option value="5">5 stars</option><option value="4">4 stars</option><option value="3">3 stars</option><option value="2">2 stars</option><option value="1">1 star</option></select>`:""}${b.rating?`<span class="rating">★ ${b.rating}/5</span>`:""}</div></article>`;
    }).join("");
    $("#sessionsEmpty").classList.toggle("hidden",list.length>0);
  }
  function renderMentor(){
    const mine=state.offers.filter(o=>o.mentorId===state.currentMember);
    $("#myOffersGrid").innerHTML=mine.length?mine.map(o=>`<div class="my-offer"><strong>${escapeHTML(o.title)}</strong><span>${o.category} · ${o.level} · ${o.cost} credits · ${o.slots.filter(s=>!bookedSlot(o.id,s)&&new Date(s)>now()).length} open slots</span></div>`).join(""):'<div class="table-empty">You have not published any offers yet.</div>';
    const bookings=state.bookings.filter(b=>b.mentorId===state.currentMember).sort((a,b)=>new Date(a.slot)-new Date(b.slot));
    $("#mentorBookingCount").textContent=bookings.length;
    $("#mentorBookingList").innerHTML=bookings.length?bookings.map(b=>`<div class="mentor-booking-row"><div><strong>${escapeHTML(b.title)} · ${escapeHTML(b.learnerName)}</strong><span>${fmt(b.slot)} · ${b.status}</span></div>${b.status==="Booked"?`<button class="small-btn" data-complete="${b.id}" ${new Date(b.slot)>now()?"disabled":""}>Complete</button>`:`<span>${b.status}</span>`}</div>`).join(""):'<div class="table-empty">No bookings on your offers yet.</div>';
  }
  function renderAll(){renderStats();renderMarketplace();renderLedger();renderSessions();renderMentor();}
  function showView(view){
    $$(".view-panel").forEach(p=>p.classList.toggle("active",p.id==="view-"+view));
    $$(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
    const labels={marketplace:"Marketplace",wallet:"My Wallet",sessions:"My Sessions",mentor:"Mentor Desk"};
    $("#crumbTitle").textContent=labels[view];$("#pageHeading").innerHTML=({marketplace:"Discover your next skill<span>.</span>",wallet:"Your credits, clearly tracked<span>.</span>",sessions:"Your learning journey<span>.</span>",mentor:"Share what you know<span>.</span>"})[view];
    $("#pageSubtitle").textContent=({marketplace:"Trade your knowledge. Pick up something new. No money, just time.",wallet:"Every credit is tracked. Teach to earn, learn to spend.",sessions:"Keep track of what you're learning and teaching.",mentor:"Share your expertise and help someone grow."})[view];
    $("#sidebar").classList.remove("open");window.scrollTo({top:0,behavior:"smooth"});
  }
  function openBooking(offerId){
    const o=getOffer(offerId);if(!o)return;
    if(o.mentorId===state.currentMember){toast("You cannot book your own offer.","error");return;}
    const slots=o.slots.filter(s=>new Date(s)>now()&&!bookedSlot(o.id,s));
    if(!slots.length){toast("This offer has no available slots.","error");return;}
    selectedOffer=o;$("#modalTitle").textContent=o.title;$("#modalMentor").textContent="Mentor: "+o.mentor;
    $("#modalDuration").textContent=o.duration+" min";$("#modalCost").textContent=o.cost+" credits";$("#modalBalance").textContent=wallet(state.currentMember).balance+" credits";
    $("#slotSelect").innerHTML=slots.map(s=>`<option value="${s}">${fmt(s)}</option>`).join("");
    $("#bookingWarning").textContent=`${o.cost} credits will be deducted immediately. You have ${wallet(state.currentMember).balance} credits available.`;
    $("#bookingModal").classList.remove("hidden");
  }
  function confirmBooking(){
    if(!selectedOffer)return;const o=selectedOffer,slot=$("#slotSelect").value,id=state.currentMember,w=wallet(id);
    if(o.mentorId===id)return toast("You cannot book your own offer.","error");
    if(w.balance<o.cost)return toast("Not enough credits. Earn credits by teaching first.","error");
    if(activeFor(id).length>=3)return toast("Booking limit reached. You can have only 3 active bookings.","error");
    if(!slot||new Date(slot)<=now())return toast("This time slot is in the past or invalid.","error");
    if(bookedSlot(o.id,slot))return toast("Sorry, this slot has already been taken.","error");
    const start=new Date(slot).getTime(),end=start+o.duration*60000;
    const overlap=activeFor(id).some(b=>{const other=getOffer(b.offerId);const s=new Date(b.slot).getTime(),e=s+(other?.duration||b.duration)*60000;return start<e&&s<end;});
    if(overlap)return toast("You already have another session at this time.","error");
    if(o.mentorId===id)return toast("You cannot book your own offer.","error");
    w.balance-=o.cost;const booking={id:uid("SS"),offerId:o.id,title:o.title,mentor:o.mentor,mentorId:o.mentorId,learnerId:id,learnerName:current().name,slot,cost:o.cost,duration:o.duration,status:"Booked",createdAt:iso(now()),rating:null};
    state.bookings.push(booking);w.ledger.push({type:"Booking",amount:-o.cost,date:iso(now()),session:o.title,bookingId:booking.id});save();$("#bookingModal").classList.add("hidden");$("#successBookingId").textContent=booking.id;$("#successModal").classList.remove("hidden");selectedOffer=null;renderAll();
  }
  function cancelBooking(id){
    const b=state.bookings.find(x=>x.id===id);if(!b||b.status!=="Booked")return toast("Only booked sessions can be cancelled.","error");
    const hours=(new Date(b.slot)-now())/3600000;if(hours<=0)return toast("This session has already started or passed.","error");
    const refund=hours>=2?b.cost:Math.floor(b.cost/2);b.status="Cancelled";b.cancelledAt=iso(now());
    const w=wallet(b.learnerId);w.balance+=refund;w.ledger.push({type:"Refund",amount:refund,date:iso(now()),session:b.title,bookingId:b.id});
    save();renderAll();toast(`Session cancelled. ${refund} credit${refund===1?"":"s"} refunded.`,"success");
  }
  function completeBooking(id){
    const b=state.bookings.find(x=>x.id===id);if(!b||b.status!=="Booked")return toast("This session cannot be completed.","error");
    if(b.mentorId!==state.currentMember)return toast("Only the mentor can complete this session.","error");
    if(new Date(b.slot)>now())return toast("You can complete this session only after its start time.","error");
    b.status="Completed";b.completedAt=iso(now());const w=wallet(b.mentorId);w.balance+=b.cost;w.ledger.push({type:"Earning",amount:b.cost,date:iso(now()),session:b.title,bookingId:b.id});
    save();renderAll();toast(`${b.cost} credits added to your wallet!`,"success");
  }
  function rateBooking(id,value){
    const b=state.bookings.find(x=>x.id===id),o=b&&getOffer(b.offerId),rating=Number(value);
    if(!b||b.status!=="Completed"||b.rating||rating<1||rating>5)return toast("This session cannot be rated again.","error");
    b.rating=rating;o.ratings=o.ratings||[];const oldCount=o.ratingCount||0;o.ratings.push(rating);o.ratingCount=oldCount+1;o.rating=Number((((o.rating||0)*oldCount+rating)/o.ratingCount).toFixed(1));
    save();renderAll();toast("Thanks! Your rating has been added.","success");
  }
  function createOffer(e){
    e.preventDefault();const f=new FormData(e.target),title=String(f.get("title")||"").trim(),category=f.get("category"),level=f.get("level"),duration=Number(f.get("duration")),cost=Number(f.get("cost")),slot=new Date(f.get("slot"));
    if(!title||!category||!level||!f.get("slot")||isNaN(slot)||slot<=now())return toast("Enter valid details and a future time slot.","error");
    if(![30,60].includes(duration)||cost<1||cost>5)return toast("Duration or credit cost is invalid.","error");
    const o={id:uid("offer"),title,mentor:current().name,mentorId:current().id,category,level,duration,cost,rating:0,ratingCount:0,ratings:[],slots:[iso(slot)]};
    state.offers.unshift(o);save();e.target.reset();setDefaultSlot();populateCategories();renderAll();toast("Your skill offer is now live!","success");showView("marketplace");
  }
  function setDefaultSlot(){
    const d=new Date();d.setDate(d.getDate()+1);d.setMinutes(0,0,0);d.setHours(Math.max(9,d.getHours()+2));
    $("#firstSlot").min=localDateTimeValue(new Date());$("#firstSlot").value=localDateTimeValue(d);
  }
  // Navigation and interactions
  $$(".nav-link,[data-view]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
  $("#memberSelect").addEventListener("change",e=>{state.currentMember=e.target.value;save();renderAll();toast(`Switched to ${current().name}.`);});
  ["searchInput","categoryFilter","levelFilter","sortSelect"].forEach(id=>$("#"+id).addEventListener(id==="searchInput"?"input":"change",renderMarketplace));
  $("#clearFilters").addEventListener("click",()=>{$("#searchInput").value="";$("#categoryFilter").value="";$("#levelFilter").value="";$("#sortSelect").value="recommended";renderMarketplace();});
  $("#offerGrid").addEventListener("click",e=>{const b=e.target.closest("[data-book]");if(b)openBooking(b.dataset.book);});
  $("#confirmBooking").addEventListener("click",confirmBooking);
  $("#successDone").addEventListener("click",()=>{$("#successModal").classList.add("hidden");showView("sessions");});
  $$("[data-close]").forEach(b=>b.addEventListener("click",()=>$("#"+b.dataset.close).classList.add("hidden")));
  $$(".modal-backdrop").forEach(m=>m.addEventListener("click",e=>{if(e.target===m)m.classList.add("hidden");}));
  $$(".tab").forEach(b=>b.addEventListener("click",()=>{$$(".tab").forEach(x=>x.classList.toggle("active",x===b));sessionFilter=b.dataset.sessionFilter;renderSessions();}));
  $("#sessionList").addEventListener("click",e=>{const b=e.target.closest("[data-cancel]");if(b)cancelBooking(b.dataset.cancel);});
  $("#sessionList").addEventListener("change",e=>{if(e.target.matches("[data-rate]")&&e.target.value)rateBooking(e.target.dataset.rate,e.target.value);});
  $("#mentorBookingList").addEventListener("click",e=>{const b=e.target.closest("[data-complete]");if(b)completeBooking(b.dataset.complete);});
  $("#offerForm").addEventListener("submit",createOffer);
  $("#mobileMenu").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
  // Keep member selector and roll number visible and editable in one place.
  $("#memberSelect").value=state.currentMember;
  const savedRoll=localStorage.getItem("skillswap_roll_number")||"";
  $("#rollDisplay").textContent=savedRoll||"ADD YOUR ROLL NUMBER";
  $("#editRoll").addEventListener("click",()=>{
    const value=prompt("Enter your college roll number:",localStorage.getItem("skillswap_roll_number")||"");
    if(value===null)return;
    const clean=value.trim();
    if(!clean)return toast("Roll number cannot be empty.","error");
    localStorage.setItem("skillswap_roll_number",clean);
    $("#rollDisplay").textContent=clean;toast("Roll number updated.","success");
  });
  $("#resetDemo").addEventListener("click",()=>{
    if(!confirm("Reset all SkillSwap demo data? This clears bookings, wallet transactions, offers and ratings in this browser."))return;
    localStorage.removeItem(STORE_KEY);
    state=createInitialState();state.currentMember="m1";
    $("#memberSelect").value="m1";sessionFilter="all";
    $$(".tab").forEach(t=>t.classList.toggle("active",t.dataset.sessionFilter==="all"));
    $("#searchInput").value="";$("#categoryFilter").value="";$("#levelFilter").value="";$("#sortSelect").value="recommended";
    populateCategories();renderAll();showView("marketplace");toast("Demo data has been reset.","success");
  });
  $("#todayLabel").textContent=now().toLocaleDateString([],{weekday:"long",month:"long",day:"numeric"}).toUpperCase();
  setDefaultSlot();populateCategories();renderAll();
})();