/* ===== Way Health - shared JavaScript =====
   There is no server in this prototype, so all data is kept in the browser's
   localStorage. When you build the real version, this is the part that would
   be replaced by a backend + database. */

const WH = (() => {
  const KEY = 'wayhealth_v1';
  const GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
  const DEPTS = ['General Medicine', 'Cardiology', 'Orthopedics', 'ENT', 'Dermatology', 'Pediatrics',
                 'Gynecology', 'Neurology', 'Gastroenterology', 'Ophthalmology', 'Dentistry'];
  let db;

  // ---------- demo data (created the first time the site opens) ----------
  function seed() {
    // NOTE: latitude/longitude are approximate demo values. Replace with exact ones from Google Maps.
    const hospitals = [
      { id: 'jarvis',    name: ' Jarvis institute of Medical Science Hospital',                 area: 'Bengaluru',       lat: 12.3086, lng: 76.6538, pass: 'hosp123' },
      { id: 'ultron',     name: 'ultron institute of Medical Science Hospital ',   area: 'New york ',          lat: 12.3071, lng: 76.6477, pass: 'hosp123' },
      { id: 'stark', name: 'Stark institute of Medical Science  Hospital',          area: ' New-Asgard',        lat: 12.2858, lng: 76.6171, pass: 'hosp123' },
      { id: 'potts',   name: 'potts institute of Medical Science Hospital ', area: 'Wacanda',        lat: 12.3342, lng: 76.6107, pass: 'hosp123' }
    ];
    const pool = ['Dr. Doom ', 'Dr. Strange', 'Dr.banner ', 'Dr. Octavious', 'Dr. corners',
      'Dr.Howart Stark ', 'Dr. Tony Stark ', 'Dr. Steve Rogers', 'Dr.Clint  ', 'Dr.Natasha Romanoff',
      'Dr. Stan lee', 'Dr. Thor', 'Dr. Jean Foster', 'Dr. Jatka ', 'Dr. Vision ', 'Dr. Wanda'];
    const doctors = []; let n = 0;
    hospitals.forEach((h, hi) => DEPTS.forEach((d, di) => {
      const count = d === 'General Medicine' ? 2 : 1;
      for (let k = 0; k < count; k++) {
        n++;
        doctors.push({ id: 'd' + n, hid: h.id, name: pool[n % pool.length], dept: d,
          building: 'Block ' + 'ABC'[(di + hi) % 3], room: 'Room ' + (101 + ((di * 7 + k * 3 + hi) % 40)),
          available: n % 3 !== 0, pass: 'doc123' });
      }
    }));
    const stock = {};
    hospitals.forEach((h, hi) => { stock[h.id] = {}; GROUPS.forEach((g, gi) => { stock[h.id][g] = ((hi + 2) * (gi + 3) * 7) % 19; }); });
    const donors = [
      ['Preetham HB', 'B+', 'chikkamagaluru', '90000 00001'], ['Nidhi BS', 'B+', 'sringeri', '90000 00002'],
      ['Prathap P', 'A+', 'Banashankari', '90000 00003'], ['NehaShree N', 'AB+', 'Bengaluru', '90000 00004'],
      ['Likith', 'O-', 'Hassan', '90000 00005'], ['Shashank', 'A-', 'Raichur', '90000 00006'],
      ['Revanth', 'B-', 'Gokulam, Mysuru', '90000 00007'], ['Xaviar Uncle ', 'O+', 'Lakshmipuram, Mysuru', '90000 00008'],
      ['Manjunath L', 'A+', 'Rajajinagar, Mysuru', '90000 00009'], ['Fathima Z', 'B+', 'Shanthinagar, Mysuru', '90000 00010'],
      ['Arjun V', 'AB-', 'Metagalli, Mysuru', '90000 00011'], ['Deepa N', 'O+', 'Siddarthanagar, Mysuru', '90000 00012'],
      ['Sagar B', 'A+', 'Hootagalli, Mysuru', '90000 00013']
    ].map((d, i) => ({ id: 'bd' + i, name: d[0], group: d[1], loc: d[2], phone: d[3] }));
    const living = [
      { name: 'Rohith ', phone: '90000 10001', organ: 'Kidney', group: 'B+', loc: 'Panjab' },
      { name: 'Virat', phone: '90000 10002', organ: 'Liver (partial)', group: 'O+', loc: 'Mandya Pradesh' },
      { name: 'shugman ', phone: '90000 10003', organ: 'Bone marrow', group: 'A+', loc: 'Delhi' }];
    const pledges = [
      { name: 'Sita', phone: '90000 20001', group: 'O+', organs: ['Kidney', 'Liver', 'Cornea'], loc: 'Mysuru', family: 'Raam (husband) 90000 20011' },
      { name: 'Ramesh', phone: '90000 20002', group: 'A+', organs: ['Heart', 'Cornea', 'Skin'], loc: 'Mysuru', family: 'Latha (wife) 90000 20012' }];
    const recipients = [
      { name: 'Babar', phone: '90000 30001', organ: 'Kidney', group: 'B+', hospital: 'Jarvis institute of Medical Science Hospital', urgency: 'High' },
      { name: 'Travis Head', phone: '90000 30002', organ: 'Cornea', group: 'O+', hospital: 'Stark institute of Medical Science  Hospitals', urgency: 'Normal' }];
    return { hospitals, doctors, stock, donors, bloodReq: [], living, pledges, recipients,
             appts: [], symptoms: [], feedback: [], team: [] };
  }

  function load() {
    try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e) { db = null; }
    if (!db) { db = seed(); save(); }
    return db;
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(db)); }
  function reset() { localStorage.removeItem(KEY); location.reload(); }

  // ---------- small helpers ----------
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const today = () => new Date().toISOString().slice(0, 10);
  const hospital = id => db.hospitals.find(h => h.id === id);
  const hospitalOptions = (sel) => db.hospitals.map(h => `<option value="${h.id}" ${h.id === sel ? 'selected' : ''}>${esc(h.name)}</option>`).join('');
  const groupOptions = () => GROUPS.map(g => `<option>${g}</option>`).join('');

  function toast(msg) {
    let box = document.getElementById('toasts');
    if (!box) { box = document.createElement('div'); box.id = 'toasts'; document.body.appendChild(box); }
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; box.appendChild(t);
    setTimeout(() => t.remove(), 5000);
  }
  function notify(title, body) {
    toast(title + ' - ' + body);
    if ('Notification' in window && Notification.permission === 'granted') new Notification(title, { body });
  }
  function askNotifyPermission() {
    if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission();
  }

  // Reminder: if this browser holds an appointment that is within the next hour, remind the user.
  function checkReminders() {
    const now = new Date();
    db.appts.forEach(a => {
      if (a.status !== 'Booked' || a.reminded || a.date !== today()) return;
      const t = a.arrive || a.time; const [hh, mm] = t.split(':').map(Number);
      const diff = (new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm) - now) / 60000;
      if (diff <= 60 && diff > -30) {
        a.reminded = true; save();
        const h = hospital(a.hid), d = db.doctors.find(x => x.id === a.did);
        notify('Appointment reminder', `Please reach ${h ? h.name : 'the hospital'} at ${t} to meet ${d ? d.name : 'your doctor'}.`);
      }
    });
  }

  // ---------- shared navigation + footer (every page has <div id="nav"> and <div id="foot">) ----------
  function layout() {
    let cur = location.pathname.split('/').pop() || 'index.html';
    if (cur === 'doctors.html') cur = 'hospital.html';
    const items = [['index.html', 'Home'], ['hospital.html', 'Hospital'], ['ai.html', 'Demo AI'], ['map.html', 'Map'],
      ['bloodbank.html', 'Blood Bank'], ['transplant.html', 'Transplant'], ['team.html', 'Team'], ['feedback.html', 'Feedback']];
    document.getElementById('nav').outerHTML = `<header class="nav"><div class="wrap">
      <a class="brand" href="index.html">Way<span>Health</span></a>
      <nav class="links">${items.map(i => `<a href="${i[0]}" class="${i[0] === cur ? 'on' : ''}">${i[1]}</a>`).join('')}</nav></div></header>`;
    document.getElementById('foot').outerHTML = `<footer><div class="wrap cols">
      <div><b style="color:#fff;font-size:1.1rem">WayHealth</b><br>One website for every hospital.<br>Less waiting, more caring.</div>
      <div>Emergency: <b style="color:#fff">108</b> (Ambulance)<br>Tele-MANAS (mental health): <b style="color:#fff">14416</b></div>
      <div class="small">Demo prototype. Information shown is not medical advice.<br>
      <a href="#" onclick="if(confirm('Erase all demo data and start fresh?'))WH.reset();return false">Reset demo data</a></div>
      </div></footer>`;
    checkReminders(); setInterval(checkReminders, 60000);
  }

  load();
  return { get db() { return db; }, save, reset, esc, uid, today, hospital, hospitalOptions, groupOptions,
           toast, notify, askNotifyPermission, layout, GROUPS, DEPTS };
})();