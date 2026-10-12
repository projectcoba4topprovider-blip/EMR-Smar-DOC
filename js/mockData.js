/**
 * EMR TOP - Medical Records & Patient Dataset
 * Realistically populated with Thai patient demographics, vitals, and medical documents
 */

const SAMPLE_PAPER_THUMBNAIL = "images/doc-paper.jpg";
const AVATAR_FEMALE = "images/avatar-female.jpg";
const AVATAR_MALE = "images/avatar-male.jpg";

const INITIAL_PATIENTS = [
  {
    id: "p1",
    name: "น.ส. สมชาย คงกระพันธิ์",
    gender: "female",
    age: "28 ปี",
    hn: "1223456/69",
    ward: "หอศัลยกรรมทั่วไป",
    bed: "เตียง 08-B",
    department: "ipd",
    avatar: AVATAR_FEMALE,
    vitals: {
      bt: "37.00",
      bp: "119/79",
      bp_raw: "119.000/79.00",
      pr: "70",
      pr_raw: "70.00 ครั้ง/นาที",
      rr: "20",
      rr_raw: "70 ครั้ง/นาที",
      o2sat: "90.0%",
      o2Alert: true,
      bmi: "22.00",
      height: "157 ซม.",
      height_raw: "157 cm.",
      weight: "64 กก.",
      weight_raw: "64 kg.",
      waist: "87.0 ซม.",
      waist_raw: "87.0 CM",
      recordedAt: "09/10/2569 08:30 น."
    },
    documents: [
      { id: "d101", title: "ใบรับรองแพทย์", type: "medical_certificate", createdAt: "10/07/2026 15:48:18", pages: 16, thumbnail: SAMPLE_PAPER_THUMBNAIL, status: "signed" },
      { id: "d102", title: "ใบรับรองแพทย์", type: "medical_certificate", createdAt: "10/07/2026 15:48:18", pages: 16, thumbnail: SAMPLE_PAPER_THUMBNAIL, status: "signed" },
      { id: "d103", title: "ใบรับรองแพทย์", type: "medical_certificate", createdAt: "10/07/2026 15:48:18", pages: 16, thumbnail: SAMPLE_PAPER_THUMBNAIL, status: "signed" },
      { id: "d104", title: "ใบรับรองแพทย์", type: "medical_certificate", createdAt: "10/07/2026 15:48:18", pages: 16, thumbnail: SAMPLE_PAPER_THUMBNAIL, status: "signed" },
      { id: "d105", title: "ใบรับรองแพทย์", type: "medical_certificate", createdAt: "10/07/2026 15:48:18", pages: 16, thumbnail: SAMPLE_PAPER_THUMBNAIL, status: "signed" },
      { id: "d106", title: "ใบรับรองแพทย์", type: "medical_certificate", createdAt: "10/07/2026 15:48:18", pages: 16, thumbnail: SAMPLE_PAPER_THUMBNAIL, status: "signed" },
      { id: "d107", title: "ใบรับรองแพทย์", type: "medical_certificate", createdAt: "10/07/2026 15:48:18", pages: 16, thumbnail: SAMPLE_PAPER_THUMBNAIL, status: "signed" },
      { id: "d108", title: "ใบรับรองแพทย์", type: "medical_certificate", createdAt: "10/07/2026 15:48:18", pages: 16, thumbnail: SAMPLE_PAPER_THUMBNAIL, status: "signed" },
      { id: "d109", title: "ใบรับรองแพทย์", type: "medical_certificate", createdAt: "10/07/2026 15:48:18", pages: 16, thumbnail: SAMPLE_PAPER_THUMBNAIL, status: "signed" },
      { id: "d110", title: "ใบรับรองแพทย์", type: "medical_certificate", createdAt: "10/07/2026 15:48:18", pages: 16, thumbnail: SAMPLE_PAPER_THUMBNAIL, status: "signed" },
      { id: "d111", title: "ใบรับรองแพทย์", type: "medical_certificate", createdAt: "10/07/2026 15:48:18", pages: 16, thumbnail: SAMPLE_PAPER_THUMBNAIL, status: "signed" },
      { id: "d112", title: "ใบรับรองแพทย์", type: "medical_certificate", createdAt: "10/07/2026 15:48:18", pages: 16, thumbnail: SAMPLE_PAPER_THUMBNAIL, status: "signed" }
    ]
  },
  {
    id: "p2",
    name: "นาย สุรเดช สุขใจดี",
    gender: "male",
    age: "45 ปี",
    hn: "1098421/69",
    ward: "หอผู้ป่วยอายุรกรรม",
    bed: "เตียง 12-A",
    department: "med",
    avatar: AVATAR_MALE,
    vitals: {
      bt: "36.80",
      bp: "128/82",
      bp_raw: "128.000/82.00",
      pr: "74",
      pr_raw: "74.00 ครั้ง/นาที",
      rr: "18",
      rr_raw: "18 ครั้ง/นาที",
      o2sat: "98.0%",
      o2Alert: false,
      bmi: "24.10",
      height: "172 ซม.",
      height_raw: "172 cm.",
      weight: "71 กก.",
      weight_raw: "71 kg.",
      waist: "84.0 ซม.",
      waist_raw: "84.0 CM",
      recordedAt: "09/10/2569 09:15 น."
    },
    documents: [
      { id: "d201", title: "บันทึกการตรวจรักษา (Progress Note)", type: "progress_note", createdAt: "09/10/2026 09:30:00", pages: 4, thumbnail: SAMPLE_PAPER_THUMBNAIL, status: "signed" },
      { id: "d202", title: "ผลการตรวจแล็บ CBC & Blood Sugar", type: "lab_report", createdAt: "09/10/2026 08:45:10", pages: 2, thumbnail: SAMPLE_PAPER_THUMBNAIL, status: "signed" },
      { id: "d203", title: "ใบสั่งยาผู้ป่วยใน (Inpatient Order)", type: "doctor_order", createdAt: "08/10/2026 17:00:22", pages: 3, thumbnail: SAMPLE_PAPER_THUMBNAIL, status: "pending" }
    ]
  },
  {
    id: "p3",
    name: "นาง วรรณา ศรีสวัสดิ์",
    gender: "female",
    age: "52 ปี",
    hn: "1154320/69",
    ward: "หอศัลยกรรมทั่วไป",
    bed: "เตียง 05-A",
    department: "ipd",
    avatar: AVATAR_FEMALE,
    vitals: {
      bt: "37.20",
      bp: "135/88",
      bp_raw: "135.000/88.00",
      pr: "82",
      pr_raw: "82.00 ครั้ง/นาที",
      rr: "20",
      rr_raw: "20 ครั้ง/นาที",
      o2sat: "92.0%",
      o2Alert: true,
      bmi: "26.40",
      height: "155 ซม.",
      height_raw: "155 cm.",
      weight: "63.5 กก.",
      weight_raw: "63.5 kg.",
      waist: "89.0 ซม.",
      waist_raw: "89.0 CM",
      recordedAt: "09/10/2569 07:40 น."
    },
    documents: [
      { id: "d301", title: "ใบยินยอมรับการผ่าตัด (Consent Form)", type: "consent", createdAt: "08/10/2026 14:10:00", pages: 6, thumbnail: SAMPLE_PAPER_THUMBNAIL, status: "signed" },
      { id: "d302", title: "ใบสรุปค่ารักษาพยาบาล EMR TOP", type: "billing_sheet", createdAt: "09/10/2026 11:20:15", pages: 10, thumbnail: SAMPLE_PAPER_THUMBNAIL, status: "signed" }
    ]
  },
  {
    id: "p4",
    name: "นาย กิตติศักดิ์ เจริญพร",
    gender: "male",
    age: "36 ปี",
    hn: "1342119/69",
    ward: "แผนกผู้ป่วยนอก (OPD)",
    bed: "ห้องตรวจ 3",
    department: "opd",
    avatar: AVATAR_MALE,
    vitals: {
      bt: "36.50",
      bp: "118/75",
      bp_raw: "118.000/75.00",
      pr: "68",
      pr_raw: "68.00 ครั้ง/นาที",
      rr: "16",
      rr_raw: "16 ครั้ง/นาที",
      o2sat: "99.0%",
      o2Alert: false,
      bmi: "21.50",
      height: "175 ซม.",
      height_raw: "175 cm.",
      weight: "66 กก.",
      weight_raw: "66 kg.",
      waist: "80.0 ซม.",
      waist_raw: "80.0 CM",
      recordedAt: "09/10/2569 10:00 น."
    },
    documents: [
      { id: "d401", title: "ใบรับรองแพทย์ตรวจสุขภาพ", type: "medical_certificate", createdAt: "09/10/2026 10:30:10", pages: 2, thumbnail: SAMPLE_PAPER_THUMBNAIL, status: "signed" }
    ]
  },
  {
    id: "p5",
    name: "น.ส. พัชราภรณ์ วิไลรัตน์",
    gender: "female",
    age: "31 ปี",
    hn: "1487291/69",
    ward: "หอผู้ป่วยสูติ-นรีเวชกรรม",
    bed: "เตียง 02-C",
    department: "obg",
    avatar: AVATAR_FEMALE,
    vitals: {
      bt: "36.90",
      bp: "112/72",
      bp_raw: "112.000/72.00",
      pr: "76",
      pr_raw: "76.00 ครั้ง/นาที",
      rr: "18",
      rr_raw: "18 ครั้ง/นาที",
      o2sat: "97.5%",
      o2Alert: false,
      bmi: "20.80",
      height: "162 ซม.",
      height_raw: "162 cm.",
      weight: "54.5 กก.",
      weight_raw: "54.5 kg.",
      waist: "72.0 ซม.",
      waist_raw: "72.0 CM",
      recordedAt: "09/10/2569 08:00 น."
    },
    documents: [
      { id: "d501", title: "บันทึกการตรวจอัลตราซาวด์ (US Note)", type: "progress_note", createdAt: "09/10/2026 09:00:00", pages: 5, thumbnail: SAMPLE_PAPER_THUMBNAIL, status: "signed" }
    ]
  },
  {
    id: "p6",
    name: "ด.ช. ปวริศร์ รัตนโชติ",
    gender: "male",
    age: "8 ปี",
    hn: "1598402/69",
    ward: "หอผู้ป่วยกุมารเวชกรรม",
    bed: "เตียง 04-P",
    department: "ped",
    avatar: AVATAR_MALE,
    vitals: {
      bt: "38.20",
      bp: "105/65",
      bp_raw: "105.000/65.00",
      pr: "96",
      pr_raw: "96.00 ครั้ง/นาที",
      rr: "24",
      rr_raw: "24 ครั้ง/นาที",
      o2sat: "94.0%",
      o2Alert: true,
      bmi: "16.20",
      height: "128 ซม.",
      height_raw: "128 cm.",
      weight: "26.5 กก.",
      weight_raw: "26.5 kg.",
      waist: "58.0 ซม.",
      waist_raw: "58.0 CM",
      recordedAt: "09/10/2569 07:15 น."
    },
    documents: [
      { id: "d601", title: "ใบสั่งยาและแผนการรักษาโรคไข้หวัดใหญ่", type: "doctor_order", createdAt: "09/10/2026 08:20:00", pages: 3, thumbnail: SAMPLE_PAPER_THUMBNAIL, status: "signed" }
    ]
  }
];

const INITIAL_PHARMACY_ORDERS = [
  {
    id: "rx-01",
    patientName: "นาย สมชาย บุญมี",
    hn: "500702/69",
    regimen: "Regimen ยาเคมีบำบัด",
    doctor: "นพ. ธนกฤต วิโรจน์กุล (ว.45892)",
    date: "10/10/2569",
    time: "09:15 น.",
    type: "OPD",
    location: "opd-pharmacy-1",
    status: "pending", // รอดำเนินการ
    thumbnail: SAMPLE_PAPER_THUMBNAIL,
    medicines: [
      { name: "Cisplatin 50 mg/m2 IV infusion", dose: "80 mg in NSS 500 ml over 2 hr", qty: "1 ขวด" },
      { name: "Ondansetron 8 mg IV stat", dose: "8 mg IV 30 min before chemo", qty: "1 หลอด" },
      { name: "Dexamethasone 10 mg IV stat", dose: "10 mg IV 30 min before chemo", qty: "2 หลอด" }
    ]
  },
  {
    id: "rx-02",
    patientName: "นาย สมชาย บุญมี",
    hn: "500702/69",
    regimen: "Regimen ยาเคมีบำบัด",
    doctor: "นพ. ธนกฤต วิโรจน์กุล (ว.45892)",
    date: "10/10/2569",
    time: "08:45 น.",
    type: "OPD",
    location: "opd-pharmacy-1",
    status: "completed", // เตรียมเสร็จแล้ว
    thumbnail: SAMPLE_PAPER_THUMBNAIL,
    medicines: [
      { name: "Fluorouracil (5-FU) 400 mg/m2 IV bolus", dose: "600 mg IV push", qty: "2 หลอด" },
      { name: "Leucovorin 200 mg/m2 IV infusion", dose: "300 mg in D5W 250 ml", qty: "1 ขวด" },
      { name: "Metoclopramide 10 mg Tab", dose: "1 เม็ด วันละ 3 ครั้ง ก่อนอาหาร", qty: "10 เม็ด" }
    ]
  },
  {
    id: "rx-03",
    patientName: "นาย สมชาย บุญมี",
    hn: "500702/69",
    regimen: "Regimen ยาเคมีบำบัด",
    doctor: "นพ. ธนกฤต วิโรจน์กุล (ว.45892)",
    date: "10/10/2569",
    time: "09:30 น.",
    type: "OPD",
    location: "opd-pharmacy-1",
    status: "preparing", // กำลังเตรียม
    thumbnail: SAMPLE_PAPER_THUMBNAIL,
    medicines: [
      { name: "Paclitaxel 175 mg/m2 IV infusion", dose: "260 mg in D5W 500 ml over 3 hr", qty: "1 ขวด" },
      { name: "Diphenhydramine 50 mg IV", dose: "50 mg IV 30 min before chemo", qty: "1 หลอด" },
      { name: "Ranitidine 50 mg IV", dose: "50 mg IV 30 min before chemo", qty: "1 หลอด" }
    ]
  },
  {
    id: "rx-04",
    patientName: "นาย สมชาย บุญมี",
    hn: "500702/69",
    regimen: "Regimen ยาเคมีบำบัด",
    doctor: "พญ. นภาพร ประเสริฐวิทย์",
    date: "10/10/2569",
    time: "10:00 น.",
    type: "OPD",
    location: "opd-pharmacy-2",
    status: "preparing", // กำลังเตรียม
    thumbnail: SAMPLE_PAPER_THUMBNAIL,
    medicines: [
      { name: "Carboplatin AUC 5 IV infusion", dose: "450 mg in D5W 250 ml over 1 hr", qty: "1 ขวด" },
      { name: "Aprepitant 125 mg Cap", dose: "1 แคปซูล ก่อนเริ่มยา 1 ชม.", qty: "1 แคปซูล" }
    ]
  },
  {
    id: "rx-05",
    patientName: "นาย สมชาย บุญมี",
    hn: "500702/69",
    regimen: "Regimen ยาเคมีบำบัด",
    doctor: "นพ. ธนกฤต วิโรจน์กุล (ว.45892)",
    date: "10/10/2569",
    time: "10:15 น.",
    type: "OPD",
    location: "opd-pharmacy-1",
    status: "pending", // รอดำเนินการ
    thumbnail: SAMPLE_PAPER_THUMBNAIL,
    medicines: [
      { name: "Doxorubicin 60 mg/m2 IV push", dose: "90 mg IV slow push 15 min", qty: "2 หลอด" },
      { name: "Cyclophosphamide 600 mg/m2 IV", dose: "900 mg in NSS 250 ml", qty: "1 ขวด" }
    ]
  },
  {
    id: "rx-06",
    patientName: "นาย สุรเดช สุขใจดี",
    hn: "1098421/69",
    regimen: "ยาปฏิชีวนะและยาลดความดัน",
    doctor: "นพ. ธนกฤต วิโรจน์กุล (ว.45892)",
    date: "09/10/2569",
    time: "08:30 น.",
    type: "IPD",
    location: "ipd-pharmacy",
    status: "pending", // รอดำเนินการ
    thumbnail: SAMPLE_PAPER_THUMBNAIL,
    medicines: [
      { name: "Ceftriaxone 2 g IV stat & OD", dose: "2 g in NSS 100 ml drip in 30 min", qty: "1 ขวด" },
      { name: "Amlodipine 5 mg Tab", dose: "1 เม็ด วันละ 1 ครั้ง หลังอาหารเช้า", qty: "14 เม็ด" }
    ]
  },
  {
    id: "rx-07",
    patientName: "นาง วรรณา ศรีสวัสดิ์",
    hn: "1154320/69",
    regimen: "ยาแก้ปวดหลังผ่าตัด Post-Op",
    doctor: "นพ. ธนกฤต วิโรจน์กุล (ว.45892)",
    date: "09/10/2569",
    time: "11:20 น.",
    type: "IPD",
    location: "ipd-pharmacy",
    status: "preparing", // กำลังเตรียม
    thumbnail: SAMPLE_PAPER_THUMBNAIL,
    medicines: [
      { name: "Morphine 3 mg IV q 4 hr prn", dose: "3 mg IV push เมื่อมีอาการปวดแผลมาก", qty: "2 หลอด" },
      { name: "Paracetamol 500 mg Tab", dose: "1 เม็ด ทุก 6 ชม. เมื่อปวด", qty: "20 เม็ด" }
    ]
  },
  {
    id: "rx-08",
    patientName: "น.ส. รัตนา จันทร์กระจ่าง",
    hn: "1342109/69",
    regimen: "ยาวิตามินและเกลือแร่ทดแทน",
    doctor: "พญ. กานดา วัฒนากิจ",
    date: "09/10/2569",
    time: "13:00 น.",
    type: "IPD",
    location: "ipd-pharmacy",
    status: "completed", // เตรียมเสร็จแล้ว
    thumbnail: SAMPLE_PAPER_THUMBNAIL,
    medicines: [
      { name: "Multivitamin Infusion 10 ml", dose: "10 ml in 5% DN/2 1000 ml IV rate 80 ml/hr", qty: "1 หลอด" },
      { name: "KCl 20 mEq IV infusion", dose: "20 mEq in 5% DN/2 1000 ml", qty: "1 หลอด" }
    ]
  }
];

// LocalStorage Service Helper
class DataService {
  static STORAGE_KEY = "EMR_TOP_PATIENTS_DATA_V3";
  static PHARMACY_STORAGE_KEY = "EMR_TOP_PHARMACY_QUEUE_V1";

  static getPatients() {
    const raw = localStorage.getItem(DataService.STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(DataService.STORAGE_KEY, JSON.stringify(INITIAL_PATIENTS));
      return INITIAL_PATIENTS;
    }
    try {
      return JSON.parse(raw);
    } catch (e) {
      return INITIAL_PATIENTS;
    }
  }

  static savePatients(patients) {
    localStorage.setItem(DataService.STORAGE_KEY, JSON.stringify(patients));
  }

  static getPatientById(id) {
    const patients = DataService.getPatients();
    return patients.find(p => p.id === id) || patients[0];
  }

  static addDocumentToPatient(patientId, doc) {
    const patients = DataService.getPatients();
    const patient = patients.find(p => p.id === patientId);
    if (patient) {
      if (!patient.documents) patient.documents = [];
      patient.documents.unshift(doc);
      DataService.savePatients(patients);
    }
    return patients;
  }

  static deleteDocument(patientId, docId) {
    const patients = DataService.getPatients();
    const patient = patients.find(p => p.id === patientId);
    if (patient && patient.documents) {
      patient.documents = patient.documents.filter(d => d.id !== docId);
      DataService.savePatients(patients);
    }
    return patients;
  }

  // --- Pharmacy Orders Helpers ---
  static getPharmacyOrders() {
    const raw = localStorage.getItem(DataService.PHARMACY_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(DataService.PHARMACY_STORAGE_KEY, JSON.stringify(INITIAL_PHARMACY_ORDERS));
      return INITIAL_PHARMACY_ORDERS;
    }
    try {
      return JSON.parse(raw);
    } catch (e) {
      return INITIAL_PHARMACY_ORDERS;
    }
  }

  static savePharmacyOrders(orders) {
    localStorage.setItem(DataService.PHARMACY_STORAGE_KEY, JSON.stringify(orders));
  }

  static getPharmacyOrderById(orderId) {
    const orders = DataService.getPharmacyOrders();
    return orders.find(o => o.id === orderId);
  }

  static advancePharmacyStatus(orderId) {
    const orders = DataService.getPharmacyOrders();
    const order = orders.find(o => o.id === orderId);
    if (!order) return null;

    let nextStatus = order.status;
    if (order.status === 'pending') {
      nextStatus = 'preparing';
    } else if (order.status === 'preparing') {
      nextStatus = 'completed';
    }
    order.status = nextStatus;
    DataService.savePharmacyOrders(orders);
    return order;
  }

  // --- EMR Archive Requests Helpers (เอกสารย้อนหลัง) ---
  static ARCHIVE_STORAGE_KEY = "EMR_TOP_ARCHIVE_REQUESTS_V1";

  static getArchiveRequests(hn) {
    const raw = localStorage.getItem(DataService.ARCHIVE_STORAGE_KEY);
    let allRequests = INITIAL_ARCHIVE_REQUESTS;
    if (raw) {
      try { allRequests = JSON.parse(raw); } catch (e) { allRequests = INITIAL_ARCHIVE_REQUESTS; }
    } else {
      localStorage.setItem(DataService.ARCHIVE_STORAGE_KEY, JSON.stringify(INITIAL_ARCHIVE_REQUESTS));
    }
    return allRequests[hn] || [];
  }

  static addArchiveRequest(hn, newReq) {
    const raw = localStorage.getItem(DataService.ARCHIVE_STORAGE_KEY);
    let allRequests = INITIAL_ARCHIVE_REQUESTS;
    if (raw) {
      try { allRequests = JSON.parse(raw); } catch (e) { allRequests = INITIAL_ARCHIVE_REQUESTS; }
    }
    if (!allRequests[hn]) {
      allRequests[hn] = [];
    }
    allRequests[hn].unshift(newReq);
    localStorage.setItem(DataService.ARCHIVE_STORAGE_KEY, JSON.stringify(allRequests));
    return allRequests[hn];
  }
  static SETTINGS_TEMPLATES_KEY = "EMR_TOP_SETTINGS_TEMPLATES_V2";

  static getSettingsTemplates() {
    const raw = localStorage.getItem(DataService.SETTINGS_TEMPLATES_KEY);
    if (raw) {
      try { return JSON.parse(raw); } catch (e) { }
    }
    localStorage.setItem(DataService.SETTINGS_TEMPLATES_KEY, JSON.stringify(INITIAL_SETTINGS_TEMPLATES));
    return JSON.parse(JSON.stringify(INITIAL_SETTINGS_TEMPLATES));
  }

  static saveSettingsTemplates(data) {
    localStorage.setItem(DataService.SETTINGS_TEMPLATES_KEY, JSON.stringify(data));
  }

  static addSettingsTemplate(dept, type, item) {
    const data = DataService.getSettingsTemplates();
    if (!data[dept]) data[dept] = { single: [], set: [] };
    if (!data[dept][type]) data[dept][type] = [];
    data[dept][type].push(item);
    DataService.saveSettingsTemplates(data);
    return data;
  }

  static updateSettingsTemplate(dept, type, id, updatedItem) {
    const data = DataService.getSettingsTemplates();
    if (data[dept] && data[dept][type]) {
      const idx = data[dept][type].findIndex(it => it.id === id);
      if (idx !== -1) {
        data[dept][type][idx] = { ...data[dept][type][idx], ...updatedItem };
        DataService.saveSettingsTemplates(data);
      }
    }
    return data;
  }
}

const INITIAL_SETTINGS_TEMPLATES = {
  opd: {
    single: [
      { id: "tmpl-opd-01", code: "CERT01", title: "template 1", sub: "ใบรับรองแพทย์ตรวจสุขภาพทั่วไป" },
      { id: "tmpl-opd-02", code: "CERT02", title: "template 2", sub: "ใบรับรองแพทย์ตรวจสุขภาพ 5 โรค" },
      { id: "tmpl-opd-03", code: "CERT03", title: "template 3", sub: "ใบรับรองแพทย์กรณีเจ็บป่วย/ลางาน" },
      { id: "tmpl-opd-04", code: "CERT04", title: "template 4", sub: "ใบรับรองแพทย์ตรวจสุขภาพก่อนเข้างาน" },
      { id: "tmpl-opd-05", code: "CERT05", title: "template 5", sub: "ใบรับรองแพทย์ใบขับขี่กรมการขนส่ง" }
    ],
    set: [
      { id: "set-opd-01", code: "CERT01", title: "CERT01 - ใบรับรองแพทย์", sub: "template 1, template 2", templates: ["template 1", "template 2"] },
      { id: "set-opd-02", code: "CERT01", title: "CERT01 - ใบรับรองแพทย์", sub: "template 1, template 3", templates: ["template 1", "template 3"] },
      { id: "set-opd-03", code: "CERT01", title: "CERT01 - ใบรับรองแพทย์", sub: "template 2, template 4", templates: ["template 2", "template 4"] }
    ]
  },
  ipd: {
    single: [
      { id: "tmpl-ipd-01", code: "CERT01", title: "template 1", sub: "ใบรับรองแพทย์ผู้ป่วยใน (IPD)" },
      { id: "tmpl-ipd-02", code: "CERT02", title: "template 2", sub: "ใบรับรองแพทย์สรุปการรักษาใน รพ." },
      { id: "tmpl-ipd-03", code: "CERT03", title: "template 3", sub: "ใบรับรองแพทย์ประกันสินไหม" },
      { id: "tmpl-ipd-04", code: "CERT04", title: "template 4", sub: "ใบรับรองแพทย์รับตัวรักษาในหอผู้ป่วย" },
      { id: "tmpl-ipd-05", code: "CERT05", title: "template 5", sub: "ใบรับรองแพทย์ส่งต่อการรักษา (Referral)" }
    ],
    set: [
      { id: "set-ipd-01", code: "CERT01", title: "CERT01 - ใบรับรองแพทย์", sub: "template 1, template 2", templates: ["template 1", "template 2"] },
      { id: "set-ipd-02", code: "CERT01", title: "CERT01 - ใบรับรองแพทย์", sub: "template 1, template 3", templates: ["template 1", "template 3"] },
      { id: "set-ipd-03", code: "CERT01", title: "CERT01 - ใบรับรองแพทย์", sub: "template 2, template 4", templates: ["template 2", "template 4"] }
    ]
  }
};

const INITIAL_ARCHIVE_REQUESTS = {
  "1223456/69": [
    { id: "req-01", title: "IPD14000 - Medicaltion record", requestDate: "01/10/2569", approvedDate: "08/10/2569", status: "อนุมัติแล้ว (หมดอายุ)" },
    { id: "req-02", title: "IPD14000 - Medicaltion record", requestDate: "01/10/2569", approvedDate: "08/10/2569", status: "อนุมัติแล้ว (หมดอายุ)" },
    { id: "req-03", title: "IPD14000 - Medicaltion record", requestDate: "01/10/2569", approvedDate: "08/10/2569", status: "อนุมัติแล้ว (หมดอายุ)" }
  ],
  "1098421/69": [
    { id: "req-04", title: "IPD12000 - Lab Summary Report", requestDate: "05/10/2569", approvedDate: "09/10/2569", status: "อนุมัติแล้ว (หมดอายุ)" }
  ],
  "500702/69": [
    { id: "req-05", title: "OPD11000 - Chemotherapy Regimen Order", requestDate: "02/10/2569", approvedDate: "08/10/2569", status: "อนุมัติแล้ว (หมดอายุ)" }
  ]
};


