import React, { useState, useEffect } from 'react';
import { 
  X, User, Lock, Key, LogOut, CheckCircle2, AlertCircle, Plus, Trash2, Edit, Save, 
  Calendar, BookOpen, Clock, BarChart2, Award, Sparkles, Filter, RefreshCw, ChevronRight, 
  Search, Shield, GraduationCap, Check, FileText, Sliders, ArrowUpRight, TrendingUp, HeartPulse, Eye, Users, Printer, Bookmark,
  FileUp, Download, Mail, Phone, MessageSquare, Send
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  StudentAccount, StudentExerciseLog, DailyStudyLog, MockExamLog,
  ParentAccount, BookReadingLog, TopicCumulativeStat, StudentScheduleRecord,
  ContactSubmission
} from '../types';
import { 
  dbGetCoachingStudents, dbAddCoachingStudent, dbUpdateCoachingStudent, dbDeleteCoachingStudent, DEFAULT_COACHING_STUDENTS,
  dbGetSpeedReadingStudents,
  dbGetStudentLogs, dbDeleteStudentLog,
  dbGetDailyStudyLogs, dbAddDailyStudyLog, dbUpdateDailyStudyLog, dbDeleteDailyStudyLog,
  dbSubscribeToRecentDailyStudyLogs,
  dbGetMockExamLogs, dbAddMockExamLog, dbUpdateMockExamLog, dbDeleteMockExamLog,
  dbGetCurriculumProgress, dbSaveCurriculumProgress, dbAddStudentLog,
  dbGetStudentSchedule, dbMarkScheduleAsRead,
  dbGetCoachingParents, dbAddCoachingParent, dbUpdateCoachingParent, dbDeleteCoachingParent,
  dbGetBookReadingLogs, dbAddBookReadingLog, dbUpdateBookReadingLog, dbDeleteBookReadingLog,
  dbSubscribeToInquiries, dbUpdateInquiryStatus, dbDeleteInquiry
} from '../lib/firebase';
import AnxietyControlPanel from './AnxietyControlPanel';
import SchedulePlanner from './SchedulePlanner';
import TopicAnalyticsBarChart from './TopicAnalyticsBarChart';
import BookReadingTracker from './BookReadingTracker';
import ParentManagementTab from './ParentManagementTab';
import StudentReportPdfModal from './StudentReportPdfModal';
import UploadStudentSchedulePdfModal from './UploadStudentSchedulePdfModal';
import ParentPortalView from './ParentPortalView';
import HorizontalWeeklyScheduleTable from './HorizontalWeeklyScheduleTable';

interface CoachingPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

// =========================================================================
// CURRICULUM SUBJECTS & TOPICS BY GROUP
// =========================================================================
export const CURRICULUM_DATA: Record<string, { subject: string; topics: string[] }[]> = {
  'İLKOKUL': [
    {
      subject: 'Türkçe',
      topics: [
        'Okuduğunu Anlama & Metin Soruları',
        'Sözcükte Anlama & Eş/Zıt Anlamlılar',
        'Cümlede Anlama & Ana Fikir',
        'Yazım Kuralları & Büyük Harfler',
        'Noktalama İşaretleri',
        'Metin Türleri & Paragraf Yapısı'
      ]
    },
    {
      subject: 'Matematik',
      topics: [
        'Doğal Sayılar & Basamak Değeri',
        'Toplama ve Çıkarma İşlemleri',
        'Çarpma ve Bölme İşlemleri',
        'Kesirler ve Ondalık İfadeler',
        'Geometrik Şekiller ve Çevre/Alan',
        'Zaman ve Uzunluk Ölçme',
        'Veri Toplama ve Grafik Okuma'
      ]
    },
    {
      subject: 'Fen Bilimleri',
      topics: [
        'Yer Kabuğu ve Dünya’mızın Yapısı',
        'Canlılar Dünyası ve Besinlerimiz',
        'Kuvvetin Etkileri ve Mıknatıs',
        'Maddeyi Tanıyalım & Halleri',
        'Işık ve Ses Teknolojileri',
        'İnsan ve Çevre İlişkisi'
      ]
    },
    {
      subject: 'Sosyal Bilgiler',
      topics: [
        'Birey ve Toplum & Kimlik',
        'Kültür ve Mirasımız',
        'İnsanlar, Yerler ve Çevreler',
        'Bilim, Teknoloji ve Toplum',
        'Üretim, Dağıtım ve Tüketim',
        'Etkin Vatandaşlık'
      ]
    }
  ],
  'LGS': [
    {
      subject: 'Türkçe',
      topics: [
        'Fiilimsiler (Eylemsiler)',
        'Sözcükte ve Söz Gruplarında Anlama',
        'Cümlede Anlama ve Kavramlar',
        'Paragrafta Anlama ve Yapı',
        'Sözel Mantık ve Görsel Okuma',
        'Cümlenin Ögeleri',
        'Fiilde Çatı',
        'Cümle Türleri',
        'Yazım Kuralları ve Noktalama',
        'Anlatım Bozuklukları'
      ]
    },
    {
      subject: 'Matematik',
      topics: [
        'Çarpanlar ve Katlar (EBOB-EKOK)',
        'Üslü İfadeler',
        'Kareköklü İfadeler',
        'Veri Analizi (Grafikler)',
        'Basit Olayların Olma Olasılığı',
        'Cebirsel İfadeler ve Özdeşlikler',
        'Doğrusal Denklemler',
        'Eşitsizlikler',
        'Üçgenler (Açı-Kenar, Yükseklik)',
        'Eşlik ve Benzerlik',
        'Dönüşüm Geometrisi',
        'Geometrik Cisimler (Prizma, Silindir, Koni)'
      ]
    },
    {
      subject: 'Fen Bilimleri',
      topics: [
        'Mevsimler ve İklim',
        'DNA ve Genetik Kod',
        'Basınç (Katı, Sıvı, Gaz)',
        'Madde ve Endüstri (Periyodik Sistem, Tepkimeler)',
        'Basit Makineler',
        'Enerji Dönüşümleri ve Çevre Bilimi',
        'Elektrik Yükleri ve Elektrik Enerjisi'
      ]
    },
    {
      subject: 'T.C. İnkılap Tarihi',
      topics: [
        'Bir Kahraman Doğuyor (Mustafa Kemal)',
        'Milli Uyanış: Bağımsızlık Yolında',
        'Ya İstiklal Ya Ölüm (Savaşlar Dönemi)',
        'Atatürkçülük ve Çağdaşlaşan Türkiye',
        'Demokratikleşme Çabaları',
        'Atatürk Dönemi Türk Dış Politikası',
        'Atatürk’ün Ölümü ve Sonrası'
      ]
    },
    {
      subject: 'Din Kültürü',
      topics: [
        'Kader İnancı',
        'Zekat ve Sadaka',
        'Din ve Hayat',
        'Hz. Muhammed’in Örnekliği',
        'Kur’an-ı Kerim ve Özellikleri'
      ]
    },
    {
      subject: 'İngilizce',
      topics: [
        'Unit 1: Friendship',
        'Unit 2: Teen Life',
        'Unit 3: In The Kitchen',
        'Unit 4: On The Phone',
        'Unit 5: The Internet',
        'Unit 6: Adventures',
        'Unit 7: Tourism',
        'Unit 8: Chores',
        'Unit 9: Science',
        'Unit 10: Natural Forces'
      ]
    }
  ],
  'YKS': [
    {
      subject: 'TYT Türkçe',
      topics: [
        'Sözcükte Anlama ve Yorumlama',
        'Cümlede Anlama ve Anlatım',
        'Paragrafta Anlama ve Yapı',
        'Ses Bilgisi',
        'Yazım Kuralları',
        'Noktalama İşaretleri',
        'Sözcük Türleri (Isim, Sıfat, Zamir, Zarf, Edat, Bağlaç)',
        'Cümlenin Ögeleri',
        'Fiiller, Eylemsiler ve Çatı',
        'Cümle Türleri',
        'Anlatım Bozuklukları'
      ]
    },
    {
      subject: 'TYT Matematik & Geometri',
      topics: [
        'Temel Kavramlar & Sayı Basamakları',
        'Bölme-Bölünebilme & EBOB-EKOK',
        'Rasyonel ve Ondalık Sayılar',
        'Basit Eşitsizlikler ve Mutlak Değer',
        'Üslü ve Köklü İfadeler',
        'Çarpanlara Ayırma & Oran-Orantı',
        'Problemler (Sayı, Kesir, Yaş, Yüzde, Kar-Zarar, Hız, İşçi)',
        'Kümeler ve Mantık',
        'Fonksiyonlar & Polinomlar',
        'İkinci Dereceden Denklemler & Karmaşık Sayılar',
        'Permütasyon, Kombinasyon, Olasılık',
        'Geometri: Doğruda ve Üçgende Açılar',
        'Geometri: Özel Üçgenler ve Üçgende Alan',
        'Geometri: Çokgenler ve Dörtgenler',
        'Geometri: Çember ve Daire',
        'Geometri: Katı Cisimler (Prizma, Piramit, Küre)'
      ]
    },
    {
      subject: 'TYT Fen Bilimleri',
      topics: [
        'Fizik: Fizik Bilimine Giriş & Madde Özellikleri',
        'Fizik: Hareket, Kuvvet & Newton Yasaları',
        'Fizik: İş, Güç, Enerji & Isı-Sıcaklık',
        'Fizik: Basınç, Kaldırma Kuvveti & Optik',
        'Kimya: Kimya Bilimi & Periyodik Sistem',
        'Kimya: Kimyasal Türler Arası Etkileşimler',
        'Kimya: Mol Kavramı & Tepkimeler',
        'Kimya: Karışımlar & Asit-Baz-Tuz',
        'Biyoloji: Canlıların Temel Bileşenleri & Hücre',
        'Biyoloji: Canlıların Sınıflandırılması & Bölünmeler',
        'Biyoloji: Kalıtım & Ekosistem Ekolojisi'
      ]
    },
    {
      subject: 'AYT Matematik',
      topics: [
        'Polinomlar',
        'İkinci Dereceden Denklemler & Karmaşık Sayılar',
        'Eşitsizlikler ve Parabol',
        'Trigonometri',
        'Logaritma',
        'Diziler ve Seriler',
        'Limit ve Süreklilik',
        'Türev ve Uygulamaları',
        'İntegral ve Uygulamaları',
        'Noktanın ve Doğrunun Analitiği',
        'Çemberin Analitik İncelemesi'
      ]
    },
    {
      subject: 'AYT Fen Bilimleri',
      topics: [
        'Fizik: Vektörler, Tork & Denge',
        'Fizik: Newton Yasaları, Atışlar & Momentum',
        'Fizik: Elektrik ve Manyetizma',
        'Fizik: Çembersel Hareket & Basit Harmonik',
        'Fizik: Modern Fizik & Radyaktivite',
        'Kimya: Gazlar & Çözeltiler',
        'Kimya: Kimyasal Tepkimelerde Enerji, Hız & Denge',
        'Kimya: Elektrokimya & Organik Kimya',
        'Biyoloji: İnsan Fizyolojisi (Sistemler)',
        'Biyoloji: Genden Proteine (DNA, RNA, Sentez)',
        'Biyoloji: Bitki Biyolojisi & Fotosentez-Solunum'
      ]
    },
    {
      subject: 'AYT Türk Dili ve Edebiyatı',
      topics: [
        'Şiir Bilgisi & Edebi Sanatlar',
        'İslamiyet Öncesi & Divan Edebiyatı',
        'Tanzimat, Servet-i Fünun, Milli Edebiyat',
        'Cumhuriyet Dönemi Şiir ve Roman',
        'Dünya Edebiyatı & Akımlar'
      ]
    },
    {
      subject: 'TYT Tarih',
      topics: [
        'Tarih ve Zaman & Takvim Sistemleri',
        'İlk ve Orta Çağlarda Türk Dünyası',
        'İslam Medeniyetinin Doğuşu ve İlk Türk-İslam Devletleri',
        'Orta Çağ’da Dünya ve Anadolu Selçuklu',
        'Beylikten Devlete Osmanlı Siyaseti (Kuruluş ve Yükselme)',
        'Klasik Çağda Osmanlı Devlet Teşkilatı',
        'Değişen Dünya Dengeleri Karşısında Osmanlı',
        'En Uzun Yüzyıl (19. Yüzyıl Islahatlar ve Dağılma)',
        '20. Yüzyıl Başlarında Osmanlı ve I. Dünya Savaşı',
        'Milli Mücadele Hazırlık (Genelgeler ve Kongreler)',
        'I. TBMM Dönemi ve Kurtuluş Savaşı Cepheleri',
        'Mudanya, Lozan Barış Antlaşması ve Cumhuriyet',
        'Atatürkçülük, Atatürk İnkılapları ve İlkeleri',
        'Atatürk Dönemi Türk Dış Politikası'
      ]
    },
    {
      subject: 'AYT Tarih',
      topics: [
        'Tarih Bilimi & İlk Çağ Medeniyetleri',
        'Orta Çağ’da Feodalite, Hukuk ve Ticaret',
        'İlk Türk Devletleri Kültür ve Medeniyeti',
        'İslam Tarihi (Dört Halife, Emeviler, Abbasiler, Endülüs)',
        'Selçuklu Tarihi, Haçlı Seferleri ve Anadolu Beylikleri',
        'Osmanlı Kuruluş, Fetihler ve Gaza Anlayışı',
        'Dünya Gücü Osmanlı (1453-1595 Siyasi/Diplomatik Gelişmeler)',
        'Merkez ve Taşra Teşkilatı, Divan, Tımar ve Vakıflar',
        'Yeni ve Yakın Çağda Avrupa Siyasi Tarihi',
        '17. ve 18. Yüzyıl Osmanlı Islahatları ve Antlaşmalar',
        'Tanzimat, Meşrutiyet ve Kanun-i Esasi',
        'I. Dünya Savaşı Cepheleri ve Gizli Antlaşmalar',
        'Mondros, Kuva-yı Milliye ve Cemiyetler',
        'Kurtuluş Savaşı Muharebeler Dönemi (İnönü, Sakarya, Büyük Taarruz)',
        'Lozan Barış Görüşmeleri ve Diplomatik Zafer',
        'Cumhuriyet Dönemi İç Olaylar ve Çok Partili Hayat',
        'Atatürk Dış Politikası (Boğazlar, Hatay, Musul)',
        'İki Savaş Arası Dünya ve II. Dünya Savaşı',
        'Soğuk Savaş, Yumuşama ve Küreselleşen Dünya'
      ]
    },
    {
      subject: 'TYT Coğrafya',
      topics: [
        'Doğa ve İnsan Etkileşimi & Coğrafi Konum',
        'Dünyanın Şekli, Hareketleri ve Eksen Eğikliği',
        'Harita Bilgisi ve İzohips Analizi',
        'Atmosfer, Sıcaklık, Basınç ve Rüzgarlar',
        'Nem, Yağış ve Büyük İklim Tipleri',
        'Türkiye’nin İklimi ve Yağış Rejimi',
        'Yerin Yapısı ve İç Kuvvetler (Deprem, Volkanizma, Orojenez)',
        'Dış Kuvvetler (Akarsular, Rüzgarlar, Buzullar, Karstik Şekiller)',
        'Türkiye’nin Yer Şekilleri, Gölleri ve Akarsuları',
        'Su, Toprak ve Bitki Varlığı',
        'Nüfus Özellikleri, Piramitler ve Göçler',
        'Türkiye’de Yerleşme ve Nüfus Dağılışı',
        'Ekonomik Faaliyetler ve Bölge Türleri',
        'Doğal Afetler ve Korunma Yolları'
      ]
    },
    {
      subject: 'AYT Coğrafya',
      topics: [
        'Ekosistemler ve Madde Döngüleri',
        'Su Ekosistemleri ve Biyoçeşitlilik',
        'Dünya Nüfus Politikaları ve Şehirlerin Fonksiyonları',
        'Türkiye’de Şehirleşme ve Kır Yerleşmeleri',
        'Türkiye’de Tarım ve Hayvancılık',
        'Türkiye’nin Madenleri ve Enerji Kaynakları',
        'Türkiye’de Sanayi ve Ulaşım Sistemleri',
        'Türkiye’de Ticaret ve Turizm',
        'Bölgesel Kalkınma Projeleri (GAP, DAP, KOP, DOKAP)',
        'İlk Medeniyetler ve Kültür Bölgeleri',
        'Küresel Ticaret, Ham Madde ve Pazar Alanları',
        'Stratejik Boğazlar, Kanallar ve Jeopolitik',
        'Küresel ve Bölgesel Örgütler (BM, NATO, AB vb.)',
        'Çevre Sorunları ve Sürdürülebilir Doğal Kaynaklar'
      ]
    },
    {
      subject: 'Psikoloji',
      topics: [
        'Psikoloji Bilimini Tanıyalım & Psikolojinin Alanları',
        'Psikolojinin Temel Süreçleri (Duyum, Algı, Dikkat)',
        'Öğrenme, Bellek, Düşünme ve Zeka',
        'Ruh Sağlığının Temelleri & Stresle Başa Çıkma',
        'Kişilik Kuramları ve Sosyal Davranış'
      ]
    },
    {
      subject: 'Sosyoloji',
      topics: [
        'Sosyolojiye Giriş & Sosyolojik Yöntem',
        'Toplumsal Yapı ve Toplumsal İlişkiler',
        'Toplum ve Kültür',
        'Toplumsal Değişme ve Gelişme',
        'Toplumsal Kurumlar (Aile, Eğitim, Din, Ekonomi, Siyaset)',
        'Toplumsal Tabakalaşma ve Hareketlilik',
        'Toplumsal Sapma ve Toplumsal Kontrol'
      ]
    },
    {
      subject: 'Mantık',
      topics: [
        'Mantığa Giriş & Doğru Düşünme İlkeleri',
        'Klasik Mantık: Kavram, Terim ve Tanım',
        'Önermeler ve Önerme Türleri',
        'Kıyas ve Çıkarım Kuralları',
        'Sembolik Mantık (Önermeler Mantığı)',
        'Doğruluk Çizelgeleri & Tutarlılık/Geçerlilik',
        'Yüklemler Mantığı & Çok Değerli Mantık'
      ]
    },
    {
      subject: 'Felsefe',
      topics: [
        'Felsefeyi Tanıma & Felsefi Düşünce',
        'Varlık Felsefesi (Ontoloji)',
        'Bilgi Felsefesi (Epistemoloji)',
        'Ahlak Felsefesi (Etik)',
        'Siyaset, Sanat ve Din Felsefesi',
        'Felsefi Akıl Yürütme ve Metin Analizi'
      ]
    }
  ]
};

// Helper function to guarantee (Genel Konu) and (Branş Denemesi) options exist for any subject
export function getTopicsForSubject(subject: string, rawTopics: string[] = []): string[] {
  if (!subject) return [];
  const genelKonu = `${subject} (Genel Konu)`;
  const bransDenemesi = `${subject} (Branş Denemesi)`;
  
  const filtered = rawTopics.filter(
    t => t !== genelKonu && 
         t !== bransDenemesi && 
         !t.toLowerCase().endsWith('(genel konu)') && 
         !t.toLowerCase().endsWith('(branş denemesi)')
  );
  
  return [genelKonu, bransDenemesi, ...filtered];
}

export default function CoachingPanel({ isOpen, onClose }: CoachingPanelProps) {
  // Authentication State
  const [userRole, setUserRole] = useState<'none' | 'student' | 'coach' | 'parent'>('none');
  const [currentStudent, setCurrentStudent] = useState<StudentAccount | null>(null);
  const [currentParent, setCurrentParent] = useState<ParentAccount | null>(null);

  // LoginForm inputs
  const [loginTab, setLoginTab] = useState<'student' | 'parent' | 'coach'>('student');
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  // Active Main Tabs
  const [studentActiveTab, setStudentActiveTab] = useState<'program' | 'kaygi' | 'gunluk' | 'kitap' | 'analiz' | 'deneme' | 'mufredat'>('program');
  const [coachActiveTab, setCoachActiveTab] = useState<'basvurular' | 'ogrenciler' | 'veliler' | 'ders_programi' | 'konu_raporlari' | 'kitap_okuma' | 'egzersiz_raporu' | 'gunluk_rapor' | 'deneme_rapor'>('ogrenciler');

  // Inquiries (Gelen Başvurular) State for Coach
  const [inquiriesList, setInquiriesList] = useState<ContactSubmission[]>([]);
  const [inquiryFilter, setInquiryFilter] = useState<'Tümü' | 'Yeni' | 'Görüşüldü' | 'Arşivlendi'>('Tümü');
  const [inquirySearch, setInquirySearch] = useState('');
  const [inquiryMgmtMsg, setInquiryMgmtMsg] = useState('');

  // Student Schedule State
  const [studentSchedule, setStudentSchedule] = useState<StudentScheduleRecord | null>(null);
  const [selectedScheduleDay, setSelectedScheduleDay] = useState<string>('Pazartesi');

  // Database State Collections
  const [studentsList, setStudentsList] = useState<StudentAccount[]>([]);
  const [parentsList, setParentsList] = useState<ParentAccount[]>([]);
  const [exerciseLogs, setExerciseLogs] = useState<StudentExerciseLog[]>([]);
  const [dailyLogs, setDailyLogs] = useState<DailyStudyLog[]>([]);
  const [mockLogs, setMockLogs] = useState<MockExamLog[]>([]);
  const [bookLogs, setBookLogs] = useState<BookReadingLog[]>([]);
  const [completedTopics, setCompletedTopics] = useState<string[]>([]);

  // PDF Modal State
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [selectedStudentForPdf, setSelectedStudentForPdf] = useState<StudentAccount | null>(null);

  // Upload Schedule PDF Modal State
  const [isUploadSchedulePdfModalOpen, setIsUploadSchedulePdfModalOpen] = useState(false);
  const [selectedStudentForSchedulePdf, setSelectedStudentForSchedulePdf] = useState<StudentAccount | null>(null);

  // Selected Student for Schedule & Student Tracking Modal
  const [selectedStudentForSchedule, setSelectedStudentForSchedule] = useState<string>('');
  const [inspectingStudent, setInspectingStudent] = useState<StudentAccount | null>(null);

  // Filter States for Reports
  const [selectedStudentFilter, setSelectedStudentFilter] = useState<string>('all');
  const [selectedGroupFilter, setSelectedGroupFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [dailyLogsSearch, setDailyLogsSearch] = useState('');
  const [dailyLogsVisibleCount, setDailyLogsVisibleCount] = useState(50);
  const [isRefreshingData, setIsRefreshingData] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>('');
  const [dataLoadError, setDataLoadError] = useState<string>('');

  // Form States - New Daily Study Entry
  const [dailyForm, setDailyForm] = useState({
    date: new Date().toLocaleDateString('tr-TR'),
    subject: '',
    topic: '',
    solvedQuestions: 50,
    correctCount: 45,
    wrongCount: 5,
    emptyCount: 0,
    studyDurationMinutes: 60,
    notes: ''
  });
  const [dailySuccessMsg, setDailySuccessMsg] = useState('');
  const [dailyErrorMsg, setDailyErrorMsg] = useState('');

  // Form States - New Mock Exam Entry
  const [mockForm, setMockForm] = useState<{
    examName: string;
    date: string;
    subjectNets: Record<string, number>;
    score: number;
    notes: string;
  }>({
    examName: '',
    date: new Date().toLocaleDateString('tr-TR'),
    subjectNets: {},
    score: 0,
    notes: ''
  });
  const [mockSuccessMsg, setMockSuccessMsg] = useState('');
  const [mockErrorMsg, setMockErrorMsg] = useState('');

  // Form States - Student Account Management (Coach)
  const [newStudentUsername, setNewStudentUsername] = useState('');
  const [newStudentPassword, setNewStudentPassword] = useState('');
  const [newStudentFullName, setNewStudentFullName] = useState('');
  const [newStudentClass, setNewStudentClass] = useState('8. Sınıf (LGS)');
  const [studentMgmtMsg, setStudentMgmtMsg] = useState('');

  const normalizeUsername = (u?: string) => (u || '').trim().toLowerCase();

  // Fetch all coaching collections independently so one failure NEVER blocks the others
  const loadAllData = async () => {
    setIsRefreshingData(true);
    setDataLoadError('');
    try {
      const [stsRes, prtsRes, logsRes, dLogsRes, mLogsRes, bLogsRes] = await Promise.allSettled([
        dbGetCoachingStudents(),
        dbGetCoachingParents(),
        dbGetStudentLogs(),
        dbGetDailyStudyLogs(),
        dbGetMockExamLogs(),
        dbGetBookReadingLogs()
      ]);

      let failedCount = 0;

      if (stsRes.status === 'fulfilled') setStudentsList(stsRes.value);
      else { failedCount++; console.error('Coaching students load failed:', stsRes.reason); }

      if (prtsRes.status === 'fulfilled') setParentsList(prtsRes.value);
      else { failedCount++; console.error('Coaching parents load failed:', prtsRes.reason); }

      if (logsRes.status === 'fulfilled') setExerciseLogs(logsRes.value);
      else { failedCount++; console.error('Exercise logs load failed:', logsRes.reason); }

      if (dLogsRes.status === 'fulfilled') setDailyLogs(dLogsRes.value);
      else { failedCount++; console.error('Daily study logs load failed:', dLogsRes.reason); }

      if (mLogsRes.status === 'fulfilled') setMockLogs(mLogsRes.value);
      else { failedCount++; console.error('Mock exam logs load failed:', mLogsRes.reason); }

      if (bLogsRes.status === 'fulfilled') setBookLogs(bLogsRes.value);
      else { failedCount++; console.error('Book reading logs load failed:', bLogsRes.reason); }

      if (failedCount > 0) {
        setDataLoadError('Bazı veriler sunucudan yüklenemedi. Lütfen internet bağlantınızı kontrol edip "Yenile" butonuna tıklayınız.');
      }
      setLastSyncedAt(new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }));
    } catch (e) {
      console.error('loadAllData unexpected error:', e);
      setDataLoadError('Veriler yüklenirken beklenmeyen bir hata oluştu.');
    } finally {
      setIsRefreshingData(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadAllData();
      try {
        const savedSession = localStorage.getItem('gamze_coaching_auth_session');
        if (savedSession) {
          const parsed = JSON.parse(savedSession);
          if (parsed.userRole === 'coach') {
            setUserRole('coach');
            setCurrentStudent(null);
            setCurrentParent(null);
          } else if (parsed.userRole === 'student' && parsed.student) {
            setUserRole('student');
            setCurrentStudent(parsed.student);
            setCurrentParent(null);
          } else if (parsed.userRole === 'parent' && parsed.parent && parsed.student) {
            setUserRole('parent');
            setCurrentParent(parsed.parent);
            setCurrentStudent(parsed.student);
          }
        }
      } catch (err) {
        console.error('Session load error:', err);
      }
    }
  }, [isOpen]);

  // Live real-time listener for newest daily study logs + auto-refresh when returning to tab on mobile/iPad
  useEffect(() => {
    if (!isOpen || userRole === 'none') return;

    const unsubDaily = dbSubscribeToRecentDailyStudyLogs(50, (recentLogs) => {
      if (recentLogs.length === 0) return;
      setDailyLogs((prev) => {
        const byId = new Map<string, DailyStudyLog>();
        for (const item of prev) byId.set(item.id, item);
        for (const item of recentLogs) byId.set(item.id, item);
        const merged = Array.from(byId.values());
        merged.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
        return merged;
      });
      setLastSyncedAt(new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }));
    });

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        loadAllData();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    window.addEventListener('focus', handleVisibilityOrFocus);

    return () => {
      unsubDaily();
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.removeEventListener('focus', handleVisibilityOrFocus);
    };
  }, [isOpen, userRole]);

  // Live real-time subscription for inquiries in Coach View
  useEffect(() => {
    if (isOpen) {
      const unsub = dbSubscribeToInquiries((list) => {
        setInquiriesList(list);
      });
      return () => unsub();
    }
  }, [isOpen]);

  // Convert Inquiry to registered coaching student
  const handleConvertInquiryToStudent = async (inq: ContactSubmission) => {
    try {
      const base = inq.fullName.toLowerCase()
        .replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's')
        .replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ç/g, 'c')
        .replace(/[^a-z0-9]/g, '');
      let generatedUsername = base || 'ogrenci';
      if (studentsList.some(s => s.username === generatedUsername)) {
        generatedUsername = `${generatedUsername}${Math.floor(Math.random() * 89 + 10)}`;
      }
      const firstName = inq.fullName.split(' ')[0] || 'Ogrenci';
      const cleanFirstName = firstName.charAt(0).toUpperCase() + firstName.slice(1);
      const generatedPassword = `${cleanFirstName}2026`;

      const created = await dbAddCoachingStudent({
        username: generatedUsername,
        password: generatedPassword,
        fullName: inq.fullName.trim(),
        studentClass: inq.studentClass || '8. Sınıf (LGS)',
        createdAt: new Date().toLocaleDateString('tr-TR')
      });

      setStudentsList(prev => [...prev, created]);
      await dbUpdateInquiryStatus(inq.id, 'Görüşüldü');

      setInquiryMgmtMsg(`🎉 "${inq.fullName}" başarıyla Koçluk Öğrenci Listesine eklendi! Giriş Bilgileri -> Kullanıcı Adı: ${generatedUsername} / Şifre: ${generatedPassword}`);
      setTimeout(() => setInquiryMgmtMsg(''), 8000);
    } catch (err) {
      console.error('Convert inquiry error:', err);
      alert('Öğrenci eklenirken bir hata oluştu.');
    }
  };

  const handleUpdateInquiryStatus = async (id: string, status: 'Yeni' | 'Görüşüldü' | 'Arşivlendi') => {
    await dbUpdateInquiryStatus(id, status);
    setInquiriesList(prev => prev.map(i => i.id === id ? { ...i, status } : i));
  };

  const handleDeleteInquiry = async (id: string, name: string) => {
    if (confirm(`"${name}" adlı başvuru kaydını silmek istediğinize emin misiniz?`)) {
      await dbDeleteInquiry(id);
      setInquiriesList(prev => prev.filter(i => i.id !== id));
    }
  };

  // Load student progress and schedule when logged in as student or parent
  useEffect(() => {
    if (currentStudent) {
      dbGetCurriculumProgress(currentStudent.username).then((topics) => {
        setCompletedTopics(topics);
      });
      dbGetStudentSchedule(currentStudent.username).then((sch) => {
        setStudentSchedule(sch);
      });
      // Set default selected subject for daily study form
      const groupKey = getGroupKey(currentStudent.studentClass);
      const groupCurr = CURRICULUM_DATA[groupKey] || [];
      if (groupCurr.length > 0) {
        const firstSub = groupCurr[0].subject;
        const topicList = getTopicsForSubject(firstSub, groupCurr[0].topics);
        setDailyForm(prev => ({
          ...prev,
          subject: firstSub,
          topic: topicList[0] || `${firstSub} (Genel Konu)`
        }));
      }
    }
  }, [currentStudent]);

  // Real-time listener for schedule updates
  useEffect(() => {
    const handleScheduleUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<{ studentUsername: string }>;
      if (currentStudent && customEvent.detail?.studentUsername === currentStudent.username.toLowerCase()) {
        dbGetStudentSchedule(currentStudent.username).then((sch) => {
          setStudentSchedule(sch);
        });
      }
    };
    window.addEventListener('gamze-schedule-updated', handleScheduleUpdate);
    return () => {
      window.removeEventListener('gamze-schedule-updated', handleScheduleUpdate);
    };
  }, [currentStudent]);

  if (!isOpen) return null;

  // Helper to get group key 'İLKOKUL' | 'LGS' | 'YKS'
  function getGroupKey(studentClass: string): 'İLKOKUL' | 'LGS' | 'YKS' {
    const cls = (studentClass || '').toUpperCase();
    if (cls.includes('İLKOKUL') || cls.includes('4.') || cls.includes('3.')) return 'İLKOKUL';
    if (cls.includes('YKS') || cls.includes('12.') || cls.includes('MEZUN') || cls.includes('11.')) return 'YKS';
    return 'LGS'; // default
  }

  // Handle Login submission
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    if (loginTab === 'coach') {
      const u = loginUsername.trim().toLowerCase();
      const p = loginPassword.trim();
      if ((u === 'gamze' || u === 'admin') && (p === 'Gamze1283' || p === '123456' || p === 'Gamze!2026')) {
        setUserRole('coach');
        setCurrentStudent(null);
        setCurrentParent(null);
        setLoginUsername('');
        setLoginPassword('');
        if (rememberMe) {
          localStorage.setItem('gamze_coaching_auth_session', JSON.stringify({ userRole: 'coach' }));
        } else {
          localStorage.removeItem('gamze_coaching_auth_session');
        }
        loadAllData();
      } else {
        setLoginError('Hatalı eğitmen kullanıcı adı veya şifresi. (Örn: Gamze / Gamze1283)');
      }
    } else if (loginTab === 'parent') {
      // Parent Login
      const allParents = await dbGetCoachingParents();
      const allSts = await dbGetCoachingStudents();
      const inputUser = loginUsername.trim().toLowerCase();
      const inputPass = loginPassword.trim();

      const matchParent = allParents.find(
        p => p.username.toLowerCase() === inputUser && p.password === inputPass
      );

      if (matchParent) {
        // Find linked student
        const linkedStudent = allSts.find(
          s => s.username.toLowerCase() === matchParent.linkedStudentUsername.toLowerCase()
        ) || {
          id: 'temp-' + matchParent.linkedStudentUsername,
          username: matchParent.linkedStudentUsername,
          password: '',
          fullName: matchParent.linkedStudentFullName || matchParent.linkedStudentUsername,
          studentClass: matchParent.linkedStudentClass || 'LGS Grubu',
          createdAt: ''
        };

        setUserRole('parent');
        setCurrentParent(matchParent);
        setCurrentStudent(linkedStudent);
        setLoginUsername('');
        setLoginPassword('');

        if (rememberMe) {
          localStorage.setItem('gamze_coaching_auth_session', JSON.stringify({ 
            userRole: 'parent', 
            parent: matchParent, 
            student: linkedStudent 
          }));
        } else {
          localStorage.removeItem('gamze_coaching_auth_session');
        }
        loadAllData();
      } else {
        setLoginError('Veli kullanıcı adı veya şifresi hatalı. Lütfen Eğitmen Gamze Hanım tarafından tanımlanan veli giriş bilgilerinizi kontrol ediniz.');
      }
    } else {
      // Student login
      const allSts = await dbGetCoachingStudents();
      const inputUser = loginUsername.trim().toLowerCase();
      const inputPass = loginPassword.trim();
      const match = allSts.find(
        s => s.username.toLowerCase() === inputUser && s.password === inputPass
      );
      if (match) {
        setUserRole('student');
        setCurrentStudent(match);
        setCurrentParent(null);
        setLoginUsername('');
        setLoginPassword('');
        if (rememberMe) {
          localStorage.setItem('gamze_coaching_auth_session', JSON.stringify({ userRole: 'student', student: match }));
        } else {
          localStorage.removeItem('gamze_coaching_auth_session');
        }
        loadAllData();
      } else {
        // Check if user exists in Speed Reading portal to provide explicit feedback
        const speedSts = await dbGetSpeedReadingStudents();
        const speedMatch = speedSts.find(s => s.username.toLowerCase() === inputUser);
        if (speedMatch) {
          setLoginError(`"${inputUser}" kullanıcı adı Hızlı Okuma Portalı'nda kayıtlıdır ancak Koçluk Sistemine henüz eklenmemiştir. Koçluk Paneline giriş yapabilmeniz için Eğitmen Gamze Hanım'ın sizi ayrıca Koçluk Sistemine kaydetmesi gerekmektedir.`);
        } else {
          setLoginError('Kullanıcı adı veya şifre hatalı. Lütfen Eğitmen Gamze Hanım tarafından Koçluk Paneli için tanımlanan bilgilerinizi kontrol ediniz.');
        }
      }
    }
  };

  // Handle adding new daily study log
  const handleAddDailyLogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentStudent) return;
    setDailyErrorMsg('');
    if (!dailyForm.subject || !dailyForm.topic) {
      setDailyErrorMsg('Lütfen ders ve konu alanlarını doldurunuz.');
      return;
    }

    try {
      const newEntry = await dbAddDailyStudyLog({
        studentUsername: currentStudent.username,
        studentFullName: currentStudent.fullName,
        studentClass: currentStudent.studentClass,
        date: dailyForm.date || new Date().toLocaleDateString('tr-TR'),
        subject: dailyForm.subject,
        topic: dailyForm.topic,
        solvedQuestions: Number(dailyForm.solvedQuestions),
        correctCount: Number(dailyForm.correctCount),
        wrongCount: Number(dailyForm.wrongCount),
        emptyCount: Number(dailyForm.emptyCount),
        studyDurationMinutes: Number(dailyForm.studyDurationMinutes),
        notes: dailyForm.notes
      });

      setDailyLogs(prev => {
        const filtered = prev.filter(item => item.id !== newEntry.id);
        return [newEntry, ...filtered];
      });
      setDailySuccessMsg('✅ Günlük çalışma kaydınız başarıyla eklendi!');
      setTimeout(() => setDailySuccessMsg(''), 4000);

      setDailyForm(prev => ({
        ...prev,
        notes: ''
      }));
    } catch (err: any) {
      setDailyErrorMsg(err?.message || 'Çalışma kaydı kaydedilemedi. Lütfen internet bağlantınızı kontrol edip tekrar deneyiniz.');
    }
  };

  // Handle Mock Exam Submission
  const handleAddMockExamSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentStudent) return;
    if (!mockForm.examName) {
      alert('Lütfen deneme sınavı adını giriniz.');
      return;
    }

    const groupKey = getGroupKey(currentStudent.studentClass);
    let calculatedTotalNet = 0;
    Object.values(mockForm.subjectNets).forEach(n => {
      calculatedTotalNet += (Number(n) || 0);
    });

    // Approximate score multiplier
    let scoreMultiplier = 5;
    if (groupKey === 'LGS') scoreMultiplier = 5.2;
    if (groupKey === 'YKS') scoreMultiplier = 4.8;
    const calculatedScore = mockForm.score > 0 ? mockForm.score : Math.min(500, Math.round(calculatedTotalNet * scoreMultiplier * 10) / 10);

    try {
      const newExam = await dbAddMockExamLog({
        studentUsername: currentStudent.username,
        studentFullName: currentStudent.fullName,
        studentClass: currentStudent.studentClass,
        examName: mockForm.examName,
        date: mockForm.date || new Date().toLocaleDateString('tr-TR'),
        groupType: groupKey,
        subjectNets: mockForm.subjectNets,
        totalNet: Math.round(calculatedTotalNet * 100) / 100,
        score: calculatedScore,
        notes: mockForm.notes
      });

      setMockErrorMsg('');
      setMockLogs(prev => [newExam, ...prev]);
      setMockSuccessMsg('🎉 Deneme sınavı sonuçlarınız başarıyla kaydedildi!');
      setTimeout(() => setMockSuccessMsg(''), 4000);

      setMockForm({
        examName: '',
        date: new Date().toLocaleDateString('tr-TR'),
        subjectNets: {},
        score: 0,
        notes: ''
      });
    } catch (err: any) {
      setMockErrorMsg(err?.message || 'Deneme sınavı sonucu kaydedilemedi. Lütfen internet bağlantınızı kontrol edip tekrar deneyiniz.');
    }
  };

  // Toggle topic progress checkbox
  const handleToggleTopicProgress = async (topicKey: string) => {
    if (!currentStudent) return;
    let updated: string[] = [];
    if (completedTopics.includes(topicKey)) {
      updated = completedTopics.filter(t => t !== topicKey);
    } else {
      updated = [...completedTopics, topicKey];
    }
    setCompletedTopics(updated);
    await dbSaveCurriculumProgress(currentStudent.username, updated);
  };

  // Save Anxiety Exercise Log automatically from AnxietyControlPanel
  const handleAnxietyExerciseLog = async (logInfo: { exerciseTitle: string; durationSeconds: number; score: number; details?: string }) => {
    if (!currentStudent) return;
    const newLog = await dbAddStudentLog({
      studentUsername: currentStudent.username,
      studentFullName: currentStudent.fullName,
      exerciseId: 'anxiety-' + Math.random().toString(36).substring(2, 6),
      exerciseTitle: logInfo.exerciseTitle,
      categoryLabel: 'Kaygı Yönetimi',
      level: currentStudent.studentClass,
      date: new Date().toLocaleString('tr-TR'),
      durationSeconds: logInfo.durationSeconds,
      wpm: 0,
      accuracy: 100,
      score: logInfo.score
    });
    setExerciseLogs(prev => [newLog, ...prev]);
  };

  // Coach action: Create new student
  const handleCreateStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentUsername || !newStudentPassword || !newStudentFullName) {
      alert('Lütfen kullanıcı adı, şifre ve ad soyad alanlarını doldurunuz.');
      return;
    }

    const created = await dbAddCoachingStudent({
      username: newStudentUsername.trim().toLowerCase(),
      password: newStudentPassword.trim(),
      fullName: newStudentFullName.trim(),
      studentClass: newStudentClass,
      createdAt: new Date().toLocaleDateString('tr-TR')
    });

    setStudentsList(prev => [...prev, created]);
    setStudentMgmtMsg(`✅ ${created.fullName} öğrencisi başarıyla oluşturuldu!`);
    setTimeout(() => setStudentMgmtMsg(''), 4000);

    setNewStudentUsername('');
    setNewStudentPassword('');
    setNewStudentFullName('');
  };

  // Coach action: Delete Student
  const handleDeleteStudentClick = async (id: string, name: string) => {
    if (confirm(`${name} isimli öğrenci hesabını silmek istediğinize emin misiniz?`)) {
      await dbDeleteCoachingStudent(id);
      setStudentsList(prev => prev.filter(s => s.id !== id));
    }
  };

  // Coach action: Delete Daily Log
  const handleDeleteDailyLogClick = async (id: string) => {
    if (confirm('Bu günlük çalışma kaydını silmek istediğinize emin misiniz?')) {
      await dbDeleteDailyStudyLog(id);
      setDailyLogs(prev => prev.filter(l => l.id !== id));
    }
  };

  // Coach action: Delete Mock Exam Log
  const handleDeleteMockLogClick = async (id: string) => {
    if (confirm('Bu deneme sınavı kaydını silmek istediğinize emin misiniz?')) {
      await dbDeleteMockExamLog(id);
      setMockLogs(prev => prev.filter(m => m.id !== id));
    }
  };

  // Coach action: Delete Exercise Log
  const handleDeleteExerciseLogClick = async (id: string) => {
    if (confirm('Bu egzersiz performans kaydını silmek istediğinize emin misiniz?')) {
      await dbDeleteStudentLog(id);
      setExerciseLogs(prev => prev.filter(e => e.id !== id));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-md p-0 sm:p-4 overflow-y-auto">
      <div className="bg-stone-50 w-full max-w-7xl h-[100dvh] sm:h-[92vh] rounded-none sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-amber-900/20">
        
        {/* TOP HEADER BAR */}
        <div className="bg-slate-900 text-white px-3 sm:px-6 py-3 sm:py-3.5 flex items-center justify-between border-b border-[#C5A059]/40 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-[#C5A059] text-slate-900 flex items-center justify-center font-serif font-black text-lg sm:text-xl rounded shadow-md shrink-0">
              GT
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="font-serif font-black text-base sm:text-xl text-white tracking-wide uppercase truncate">
                  KOÇLUK ÖZEL PANELİ
                </h2>
                <span className="bg-[#C5A059] text-slate-950 text-[9px] sm:text-[10px] font-extrabold px-1.5 sm:px-2 py-0.5 rounded uppercase tracking-wider hidden sm:inline-block">
                  GAMZE TOSUN ÖĞRENCİ TAKİBİ
                </span>
              </div>
              <p className="text-slate-300 text-[11px] sm:text-xs truncate max-w-[200px] xs:max-w-[260px] sm:max-w-md">
                {userRole === 'coach' 
                  ? 'Gamze Hanım Yönetici, Veli ve Öğrenci Rapor Portalı' 
                  : userRole === 'parent' 
                    ? `Veli Portalı - ${currentParent?.parentFullName || 'Sayın Velimiz'} (${currentStudent?.fullName || 'Öğrenci'} Takibi)`
                    : userRole === 'student' 
                      ? `${currentStudent?.fullName} (${currentStudent?.studentClass}) Özel Sayfası` 
                      : 'Öğrenci, Veli ve Eğitmen Giriş Portalı'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {userRole !== 'none' && (
              <button
                onClick={() => loadAllData()}
                disabled={isRefreshingData}
                className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-[#C5A059]/40 text-[#C5A059] hover:text-amber-300 text-xs font-bold rounded transition-colors cursor-pointer disabled:opacity-60"
                title={lastSyncedAt ? `Verileri Yenile (Son: ${lastSyncedAt})` : 'Verileri Yenile'}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingData ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">{isRefreshingData ? 'Yenileniyor...' : 'Yenile'}</span>
              </button>
            )}

            {userRole !== 'none' && (
              <button
                onClick={() => {
                  setUserRole('none');
                  setCurrentStudent(null);
                  setCurrentParent(null);
                  localStorage.removeItem('gamze_coaching_auth_session');
                }}
                className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 bg-rose-600/20 hover:bg-rose-600 border border-rose-500/40 text-rose-300 hover:text-white text-xs font-bold rounded transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Çıkış Yap</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              title="Kapat"
              aria-label="Kapat"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* MAIN BODY AREA */}
        <div className="flex-grow overflow-y-auto p-3 sm:p-6 bg-stone-100">

          {/* ========================================================================= */}
          {/* 1. LOGIN SCREEN (WHEN NOT LOGGED IN)                                      */}
          {/* ========================================================================= */}
          {userRole === 'none' && (
            <div className="max-w-xl mx-auto my-8 bg-white p-6 sm:p-8 rounded-2xl shadow-xl border border-stone-200">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-[#C5A059]/10 border-2 border-[#C5A059] text-[#C5A059] rounded-full flex items-center justify-center mx-auto mb-3 shadow-inner">
                  <GraduationCap className="w-8 h-8" />
                </div>
                <h3 className="font-serif font-bold text-2xl text-slate-900">
                  Koçluk Özel Paneline Hoş Geldiniz
                </h3>
                <p className="text-slate-600 text-xs sm:text-sm mt-1">
                  Öğrenci, Veli veya Eğitmen hesabınızla giriş yaparak günlük çalışma, kitap okuma, sınav grafikleri ve raporlarınıza erişebilirsiniz.
                </p>
              </div>

              {/* Login Tab selector - 3 Tabs: Öğrenci | Veli | Eğitmen */}
              <div className="grid grid-cols-3 bg-stone-100 p-1 rounded-xl mb-6 border border-stone-200 gap-1">
                <button
                  type="button"
                  onClick={() => { setLoginTab('student'); setLoginError(''); }}
                  className={`py-2.5 px-2 text-xs sm:text-sm font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    loginTab === 'student'
                      ? 'bg-[#C5A059] text-slate-950 shadow-md font-extrabold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <User className="w-4 h-4 shrink-0" />
                  <span className="truncate">Öğrenci</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setLoginTab('parent'); setLoginError(''); }}
                  className={`py-2.5 px-2 text-xs sm:text-sm font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    loginTab === 'parent'
                      ? 'bg-amber-800 text-white shadow-md font-extrabold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Users className="w-4 h-4 shrink-0" />
                  <span className="truncate">Veli Girişi</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setLoginTab('coach'); setLoginError(''); }}
                  className={`py-2.5 px-2 text-xs sm:text-sm font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    loginTab === 'coach'
                      ? 'bg-slate-900 text-white shadow-md font-extrabold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Shield className="w-4 h-4 shrink-0 text-[#C5A059]" />
                  <span className="truncate">Eğitmen</span>
                </button>
              </div>

              {/* Login Error Msg */}
              {loginError && (
                <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{loginError}</span>
                </div>
              )}

              {/* Login Form */}
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
                    Kullanıcı Adı
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                    <input
                      type="text"
                      value={loginUsername}
                      onChange={(e) => setLoginUsername(e.target.value)}
                      placeholder={
                        loginTab === 'coach' 
                          ? 'Gamze' 
                          : loginTab === 'parent'
                            ? 'Gamze Hanım tarafından verilen veli kullanıcı adınız'
                            : 'Örn: lgs_ogrenci veya zeynep'
                      }
                      className="w-full pl-9 pr-3 py-2.5 bg-stone-50 border border-stone-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059]"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
                    Şifre
                  </label>
                  <div className="relative">
                    <Key className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                    <input
                      type="password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-9 pr-3 py-2.5 bg-stone-50 border border-stone-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059]"
                      required
                    />
                  </div>
                </div>

                {/* Remember Me Checkbox */}
                <div className="flex items-center justify-between py-1">
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 text-[#C5A059] bg-stone-50 border-stone-300 rounded focus:ring-[#C5A059] accent-[#C5A059] cursor-pointer"
                    />
                    <span>Beni Hatırla</span>
                  </label>
                </div>

                <button
                  type="submit"
                  className={`w-full py-3 font-bold text-sm uppercase tracking-wider rounded-lg shadow-lg transition-all cursor-pointer ${
                    loginTab === 'coach'
                      ? 'bg-slate-900 hover:bg-slate-800 text-white'
                      : loginTab === 'parent'
                        ? 'bg-amber-800 hover:bg-amber-900 text-white'
                        : 'bg-[#C5A059] hover:bg-[#b08d4b] text-slate-950'
                  }`}
                >
                  {loginTab === 'coach' 
                    ? 'Eğitmen Paneline Giriş Yap' 
                    : loginTab === 'parent'
                      ? 'Veli Portalı Girişi'
                      : 'Öğrenci Paneline Giriş Yap'}
                </button>
              </form>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 2. PARENT DASHBOARD VIEW (LOGGED IN AS PARENT)                             */}
          {/* ========================================================================= */}
          {userRole === 'parent' && currentParent && currentStudent && (
            <ParentPortalView
              parent={currentParent}
              student={currentStudent}
              dailyLogs={dailyLogs.filter(d => d.studentUsername.toLowerCase() === currentStudent.username.toLowerCase())}
              mockLogs={mockLogs.filter(m => m.studentUsername.toLowerCase() === currentStudent.username.toLowerCase())}
              bookLogs={bookLogs.filter(b => b.studentUsername.toLowerCase() === currentStudent.username.toLowerCase())}
              scheduleRecord={studentSchedule}
            />
          )}

          {/* ========================================================================= */}
          {/* 3. STUDENT DASHBOARD (LOGGED IN AS STUDENT)                               */}
          {/* ========================================================================= */}
          {userRole === 'student' && currentStudent && (
            <div className="space-y-6">
              
              {/* Student Header Info Bar */}
              <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-md border border-stone-200 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-[#C5A059] text-slate-950 font-serif font-black text-2xl rounded-xl flex items-center justify-center shadow">
                    {currentStudent.fullName.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-xl text-slate-900">
                      {currentStudent.fullName}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="bg-emerald-100 text-emerald-800 font-extrabold text-xs px-2.5 py-0.5 rounded-full border border-emerald-200">
                        {currentStudent.studentClass}
                      </span>
                      <span className="text-slate-500 text-xs">
                        Kullanıcı Adı: <code className="font-mono text-slate-700">{currentStudent.username}</code>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedStudentForPdf(currentStudent);
                      setIsPdfModalOpen(true);
                    }}
                    className="px-3.5 py-2 bg-[#2D2D2D] hover:bg-slate-900 text-[#C5A059] text-xs font-bold rounded-xl shadow transition-all cursor-pointer flex items-center gap-2"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Gelişim Raporu Al (PDF)</span>
                  </button>
                </div>
              </div>

              {/* Student Nav Tabs */}
              <div className="flex overflow-x-auto no-scrollbar scrollbar-none bg-white p-1.5 rounded-xl shadow border border-stone-200 gap-1.5 snap-x">
                <button
                  onClick={async () => {
                    setStudentActiveTab('program');
                    if (currentStudent && studentSchedule?.hasUnreadNotification) {
                      await dbMarkScheduleAsRead(currentStudent.username);
                      setStudentSchedule(prev => prev ? { ...prev, hasUnreadNotification: false } : null);
                    }
                  }}
                  className={`shrink-0 sm:flex-1 min-w-max sm:min-w-0 py-2.5 sm:py-3 px-3.5 sm:px-4 text-xs sm:text-sm font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-2 relative ${
                    studentActiveTab === 'program'
                      ? 'bg-[#C5A059] text-slate-950 shadow-md'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-stone-50'
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-amber-800 shrink-0" />
                  <span>Ders Programım</span>
                  {studentSchedule?.hasUnreadNotification && (
                    <span className="flex items-center gap-1 bg-rose-600 text-white text-[10px] font-black px-1.5 sm:px-2 py-0.5 rounded-full animate-bounce shadow-md">
                      <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />
                      YENİ!
                    </span>
                  )}
                </button>

                <button
                  onClick={() => setStudentActiveTab('kaygi')}
                  className={`shrink-0 sm:flex-1 min-w-max sm:min-w-0 py-2.5 sm:py-3 px-3.5 sm:px-4 text-xs sm:text-sm font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-2 ${
                    studentActiveTab === 'kaygi'
                      ? 'bg-[#C5A059] text-slate-950 shadow-md'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-stone-50'
                  }`}
                >
                  <HeartPulse className="w-4 h-4 shrink-0" />
                  <span>Kaygı Yönetimi</span>
                </button>

                <button
                  onClick={() => setStudentActiveTab('gunluk')}
                  className={`shrink-0 sm:flex-1 min-w-max sm:min-w-0 py-2.5 sm:py-3 px-3.5 sm:px-4 text-xs sm:text-sm font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-2 ${
                    studentActiveTab === 'gunluk'
                      ? 'bg-[#C5A059] text-slate-950 shadow-md'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-stone-50'
                  }`}
                >
                  <Calendar className="w-4 h-4 shrink-0" />
                  <span>Günlük Çalışma</span>
                </button>

                <button
                  onClick={() => setStudentActiveTab('kitap')}
                  className={`shrink-0 sm:flex-1 min-w-max sm:min-w-0 py-2.5 sm:py-3 px-3.5 sm:px-4 text-xs sm:text-sm font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-2 ${
                    studentActiveTab === 'kitap'
                      ? 'bg-[#C5A059] text-slate-950 shadow-md'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-stone-50'
                  }`}
                >
                  <Bookmark className="w-4 h-4 shrink-0 text-amber-800" />
                  <span>Kitap Okuma</span>
                </button>

                <button
                  onClick={() => setStudentActiveTab('analiz')}
                  className={`shrink-0 sm:flex-1 min-w-max sm:min-w-0 py-2.5 sm:py-3 px-3.5 sm:px-4 text-xs sm:text-sm font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-2 ${
                    studentActiveTab === 'analiz'
                      ? 'bg-[#C5A059] text-slate-950 shadow-md'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-stone-50'
                  }`}
                >
                  <BarChart2 className="w-4 h-4 shrink-0" />
                  <span>Konu & Sütun Analizi</span>
                </button>

                <button
                  onClick={() => setStudentActiveTab('deneme')}
                  className={`shrink-0 sm:flex-1 min-w-max sm:min-w-0 py-2.5 sm:py-3 px-3.5 sm:px-4 text-xs sm:text-sm font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-2 ${
                    studentActiveTab === 'deneme'
                      ? 'bg-[#C5A059] text-slate-950 shadow-md'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-stone-50'
                  }`}
                >
                  <TrendingUp className="w-4 h-4 shrink-0" />
                  <span>Deneme Sınavı</span>
                </button>

                <button
                  onClick={() => setStudentActiveTab('mufredat')}
                  className={`shrink-0 sm:flex-1 min-w-max sm:min-w-0 py-2.5 sm:py-3 px-3.5 sm:px-4 text-xs sm:text-sm font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-2 ${
                    studentActiveTab === 'mufredat'
                      ? 'bg-[#C5A059] text-slate-950 shadow-md'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-stone-50'
                  }`}
                >
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <span>Müfredat Takibi</span>
                </button>
              </div>

              {/* TAB: DERS PROGRAMIM */}
              {studentActiveTab === 'program' && currentStudent && (
                <div className="space-y-6">
                  <HorizontalWeeklyScheduleTable
                    student={currentStudent}
                    allPrograms={studentSchedule?.allPrograms || (studentSchedule ? [studentSchedule] : [])}
                    currentProgram={studentSchedule}
                    dailyLogs={dailyLogs.filter(d => d.studentUsername.toLowerCase() === currentStudent.username.toLowerCase())}
                    isCoachView={false}
                    onStatusChange={(updatedProgram) => {
                      setStudentSchedule(updatedProgram);
                    }}
                  />
                </div>
              )}

              {/* TAB 1: KAYGI YÖNETİMİ EGZERSİZLERİ */}
              {studentActiveTab === 'kaygi' && (
                <div className="bg-white rounded-2xl shadow-lg border border-stone-200 overflow-hidden">
                  <div className="p-4 bg-amber-50 border-b border-amber-200 text-amber-900 text-xs font-bold flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#C5A059]" />
                    <span>Burada yaptığınız tüm egzersiz süreleri ve sonuçları Gamze Hanım’ın koçluk rapor paneline otomatik kaydedilir.</span>
                  </div>
                  <AnxietyControlPanel 
                    studentName={currentStudent.fullName}
                    onSaveExerciseLog={handleAnxietyExerciseLog}
                  />
                </div>
              )}

              {/* TAB 2: GÜNLÜK ÇALIŞMA TAKİBİ */}
              {studentActiveTab === 'gunluk' && (
                <div className="space-y-6">
                  
                  {/* Daily Study Input Form */}
                  <div className="bg-white p-6 rounded-2xl shadow-md border border-stone-200">
                    <h4 className="font-serif font-bold text-lg text-slate-900 mb-4 flex items-center gap-2">
                      <Plus className="w-5 h-5 text-[#C5A059]" />
                      Yeni Günlük Çalışma Kaydı Ekle
                    </h4>

                    {dailySuccessMsg && (
                      <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-lg">
                        {dailySuccessMsg}
                      </div>
                    )}

                    <form onSubmit={handleAddDailyLogSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      
                      {/* Date */}
                      <div>
                        <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                          Çalışma Tarihi
                        </label>
                        <input
                          type="text"
                          value={dailyForm.date}
                          onChange={(e) => setDailyForm({ ...dailyForm, date: e.target.value })}
                          placeholder="29.07.2026"
                          className="w-full p-2.5 bg-stone-50 border border-stone-300 rounded-lg text-xs font-bold text-slate-900"
                          required
                        />
                      </div>

                      {/* Subject Dropdown */}
                      <div>
                        <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                          Ders
                        </label>
                        <select
                          value={dailyForm.subject}
                          onChange={(e) => {
                            const sub = e.target.value;
                            const groupKey = getGroupKey(currentStudent.studentClass);
                            const groupCurr = CURRICULUM_DATA[groupKey] || [];
                            const matched = groupCurr.find(c => c.subject === sub);
                            const availableTopics = getTopicsForSubject(sub, matched ? matched.topics : []);
                            setDailyForm({
                              ...dailyForm,
                              subject: sub,
                              topic: availableTopics[0] || `${sub} (Genel Konu)`
                            });
                          }}
                          className="w-full p-2.5 bg-stone-50 border border-stone-300 rounded-lg text-xs font-bold text-slate-900"
                          required
                        >
                          {(CURRICULUM_DATA[getGroupKey(currentStudent.studentClass)] || []).map((c) => (
                            <option key={c.subject} value={c.subject}>
                              {c.subject}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Topic Dropdown / Input with Quick Select for Genel Konu & Branş Denemesi */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="block text-xs font-bold uppercase text-slate-700">
                            Çalışılan Konu / Tür
                          </label>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setDailyForm({ ...dailyForm, topic: `${dailyForm.subject || 'Ders'} (Genel Konu)` })}
                              className="text-[10px] bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold px-2 py-0.5 rounded border border-amber-300 transition-colors cursor-pointer"
                              title="Genel konu tekrarı seç"
                            >
                              📌 Genel Konu
                            </button>
                            <button
                              type="button"
                              onClick={() => setDailyForm({ ...dailyForm, topic: `${dailyForm.subject || 'Ders'} (Branş Denemesi)` })}
                              className="text-[10px] bg-indigo-50 hover:bg-indigo-100 text-indigo-900 font-bold px-2 py-0.5 rounded border border-indigo-300 transition-colors cursor-pointer"
                              title="Branş denemesi seç"
                            >
                              📝 Branş Denemesi
                            </button>
                          </div>
                        </div>
                        {(() => {
                          const groupKey = getGroupKey(currentStudent.studentClass);
                          const groupCurr = CURRICULUM_DATA[groupKey] || [];
                          const matched = groupCurr.find(c => c.subject === dailyForm.subject);
                          const topicList = getTopicsForSubject(dailyForm.subject, matched ? matched.topics : []);
                          
                          if (topicList.length > 0) {
                            return (
                              <select
                                value={dailyForm.topic}
                                onChange={(e) => setDailyForm({ ...dailyForm, topic: e.target.value })}
                                className="w-full p-2.5 bg-stone-50 border border-stone-300 rounded-lg text-xs font-bold text-slate-900"
                              >
                                {topicList.map((tp) => (
                                  <option key={tp} value={tp}>
                                    {tp}
                                  </option>
                                ))}
                              </select>
                            );
                          }
                          return (
                            <input
                              type="text"
                              value={dailyForm.topic}
                              onChange={(e) => setDailyForm({ ...dailyForm, topic: e.target.value })}
                              placeholder="Konu başlığı yazın"
                              className="w-full p-2.5 bg-stone-50 border border-stone-300 rounded-lg text-xs font-bold text-slate-900"
                              required
                            />
                          );
                        })()}
                      </div>

                      {/* Solved Question Count */}
                      <div>
                        <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                          Çözülen Soru Sayısı
                        </label>
                        <input
                          type="number"
                          value={dailyForm.solvedQuestions}
                          onChange={(e) => setDailyForm({ ...dailyForm, solvedQuestions: Number(e.target.value) })}
                          min={0}
                          className="w-full p-2.5 bg-stone-50 border border-stone-300 rounded-lg text-xs font-bold text-slate-900"
                          required
                        />
                      </div>

                      {/* Correct / Wrong / Empty */}
                      <div>
                        <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                          Doğru / Yanlış / Boş
                        </label>
                        <div className="grid grid-cols-3 gap-1">
                          <input
                            type="number"
                            value={dailyForm.correctCount}
                            onChange={(e) => setDailyForm({ ...dailyForm, correctCount: Number(e.target.value) })}
                            placeholder="D"
                            className="p-2 bg-emerald-50 border border-emerald-300 text-emerald-900 rounded text-xs font-bold text-center"
                          />
                          <input
                            type="number"
                            value={dailyForm.wrongCount}
                            onChange={(e) => setDailyForm({ ...dailyForm, wrongCount: Number(e.target.value) })}
                            placeholder="Y"
                            className="p-2 bg-rose-50 border border-rose-300 text-rose-900 rounded text-xs font-bold text-center"
                          />
                          <input
                            type="number"
                            value={dailyForm.emptyCount}
                            onChange={(e) => setDailyForm({ ...dailyForm, emptyCount: Number(e.target.value) })}
                            placeholder="B"
                            className="p-2 bg-slate-50 border border-slate-300 text-slate-900 rounded text-xs font-bold text-center"
                          />
                        </div>
                      </div>

                      {/* Study Duration Minutes */}
                      <div>
                        <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                          Süre (Dakika)
                        </label>
                        <input
                          type="number"
                          value={dailyForm.studyDurationMinutes}
                          onChange={(e) => setDailyForm({ ...dailyForm, studyDurationMinutes: Number(e.target.value) })}
                          min={5}
                          className="w-full p-2.5 bg-stone-50 border border-stone-300 rounded-lg text-xs font-bold text-slate-900"
                          required
                        />
                      </div>

                      {/* Notes / Remarks */}
                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                          Günün Notu / Anlaşılmayan Kısımlar
                        </label>
                        <input
                          type="text"
                          value={dailyForm.notes}
                          onChange={(e) => setDailyForm({ ...dailyForm, notes: e.target.value })}
                          placeholder="Örn: Paragraf sorularında 3. soru kalıbını Gamze Hanım'a soracağım"
                          className="w-full p-2.5 bg-stone-50 border border-stone-300 rounded-lg text-xs text-slate-900"
                        />
                      </div>

                      {dailyErrorMsg && (
                        <div className="md:col-span-4 p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold rounded-lg">
                          {dailyErrorMsg}
                        </div>
                      )}

                      <div className="md:col-span-4 flex justify-end">
                        <button
                          type="submit"
                          className="px-6 py-2.5 bg-[#C5A059] hover:bg-[#b08d4b] text-slate-950 font-bold text-xs uppercase tracking-wider rounded-lg shadow-md transition-all cursor-pointer"
                        >
                          Günlük Çalışmayı Kaydet
                        </button>
                      </div>

                    </form>
                  </div>

                  {/* Daily Study Log History Table */}
                  {(() => {
                    const myDailyLogs = dailyLogs.filter(
                      l => normalizeUsername(l.studentUsername) === normalizeUsername(currentStudent.username)
                    );
                    return (
                      <div className="bg-white p-6 rounded-2xl shadow-md border border-stone-200">
                        <h4 className="font-serif font-bold text-lg text-slate-900 mb-4 flex items-center justify-between gap-2">
                          <span>Geçmiş Çalışma Kayıtlarım</span>
                          <span className="text-xs text-slate-500 font-sans font-normal">
                            Toplam {myDailyLogs.length} Kayıt
                          </span>
                        </h4>

                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-stone-100 text-slate-700 uppercase font-bold border-b border-stone-200">
                              <tr>
                                <th className="p-3">Tarih</th>
                                <th className="p-3">Ders</th>
                                <th className="p-3">Konu</th>
                                <th className="p-3">Soru Sayısı</th>
                                <th className="p-3">D / Y / B</th>
                                <th className="p-3">Süre</th>
                                <th className="p-3">Notlar</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-200">
                              {myDailyLogs.slice(0, 100).map((log) => (
                                <tr key={log.id} className="hover:bg-stone-50">
                                  <td className="p-3 font-bold text-slate-900 whitespace-nowrap">{log.date}</td>
                                  <td className="p-3 font-bold text-[#C5A059]">{log.subject}</td>
                                  <td className="p-3 text-slate-800">{log.topic}</td>
                                  <td className="p-3 font-extrabold text-slate-900 whitespace-nowrap">{log.solvedQuestions} Soru</td>
                                  <td className="p-3 font-mono text-slate-700 whitespace-nowrap">
                                    <span className="text-emerald-600 font-bold">{log.correctCount ?? '-'}D</span> / <span className="text-rose-600 font-bold">{log.wrongCount ?? '-'}Y</span>
                                  </td>
                                  <td className="p-3 text-slate-700 whitespace-nowrap">{log.studyDurationMinutes} dk</td>
                                  <td className="p-3 text-slate-500 max-w-xs truncate">{log.notes || '-'}</td>
                                </tr>
                              ))}
                              {myDailyLogs.length === 0 && (
                                <tr>
                                  <td colSpan={7} className="p-8 text-center text-slate-400">
                                    Henüz günlük çalışma kaydınız bulunmamaktadır. Yukarıdaki formu kullanarak ilk çalışma kaydınızı ekleyebilirsiniz.
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    );
                  })()}

                </div>
              )}

              {/* TAB: GÜNLÜK KİTAP OKUMA TAKİBİ */}
              {studentActiveTab === 'kitap' && currentStudent && (
                <BookReadingTracker
                  logs={bookLogs.filter(b => b.studentUsername.toLowerCase() === currentStudent.username.toLowerCase())}
                  student={currentStudent}
                  userRole="student"
                  onAddLog={async (newLog) => {
                    const created = await dbAddBookReadingLog(newLog);
                    setBookLogs(prev => [created, ...prev]);
                  }}
                  onDeleteLog={async (id) => {
                    await dbDeleteBookReadingLog(id);
                    setBookLogs(prev => prev.filter(b => b.id !== id));
                  }}
                />
              )}

              {/* TAB: KONU BAZLI KÜMÜLATİF ANALİZ & SÜTUN GRAFİĞİ */}
              {studentActiveTab === 'analiz' && currentStudent && (
                <div className="space-y-6">
                  <TopicAnalyticsBarChart
                    logs={dailyLogs.filter(d => d.studentUsername.toLowerCase() === currentStudent.username.toLowerCase())}
                    studentName={currentStudent.fullName}
                    studentClass={currentStudent.studentClass}
                    title={`${currentStudent.fullName} - Konu Bazlı Kümülatif Soru Çözüm & Süre Grafiği`}
                  />
                </div>
              )}

              {/* TAB 3: DENEME SINAVI TAKİBİ */}
              {studentActiveTab === 'deneme' && (
                <div className="space-y-6">
                  
                  {/* Mock Exam Entry Form */}
                  <div className="bg-white p-6 rounded-2xl shadow-md border border-stone-200">
                    <h4 className="font-serif font-bold text-lg text-slate-900 mb-4 flex items-center gap-2">
                      <BarChart2 className="w-5 h-5 text-[#C5A059]" />
                      Yeni Deneme Sınavı Sonucu Ekle ({getGroupKey(currentStudent.studentClass)})
                    </h4>

                    {mockSuccessMsg && (
                      <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-lg">
                        {mockSuccessMsg}
                      </div>
                    )}
                    {mockErrorMsg && (
                      <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold rounded-lg">
                        {mockErrorMsg}
                      </div>
                    )}

                    <form onSubmit={handleAddMockExamSubmit} className="space-y-4">
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                            Deneme Sınavı Adı
                          </label>
                          <input
                            type="text"
                            value={mockForm.examName}
                            onChange={(e) => setMockForm({ ...mockForm, examName: e.target.value })}
                            placeholder="Örn: Özdebir LGS Genel Deneme-1"
                            className="w-full p-2.5 bg-stone-50 border border-stone-300 rounded-lg text-xs font-bold text-slate-900"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                            Sınav Tarihi
                          </label>
                          <input
                            type="text"
                            value={mockForm.date}
                            onChange={(e) => setMockForm({ ...mockForm, date: e.target.value })}
                            placeholder="29.07.2026"
                            className="w-full p-2.5 bg-stone-50 border border-stone-300 rounded-lg text-xs font-bold text-slate-900"
                            required
                          />
                        </div>
                      </div>

                      {/* Course Net Input Grid per Group */}
                      <div className="bg-stone-50 p-4 rounded-xl border border-stone-200">
                        <label className="block text-xs font-extrabold uppercase text-slate-800 mb-3">
                          Ders Net Sayıları (Doğru - Yanlış/4)
                        </label>

                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                          {(CURRICULUM_DATA[getGroupKey(currentStudent.studentClass)] || []).map((c) => (
                            <div key={c.subject}>
                              <label className="block text-[11px] font-bold text-slate-700 mb-1 truncate">
                                {c.subject} Net
                              </label>
                              <input
                                type="number"
                                step="0.25"
                                value={mockForm.subjectNets[c.subject] ?? ''}
                                onChange={(e) => {
                                  const val = parseFloat(e.target.value) || 0;
                                  setMockForm({
                                    ...mockForm,
                                    subjectNets: {
                                      ...mockForm.subjectNets,
                                      [c.subject]: val
                                    }
                                  });
                                }}
                                placeholder="0.00"
                                className="w-full p-2 bg-white border border-stone-300 rounded text-xs font-bold text-slate-900 text-center"
                              />
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                            Hesaplanan Toplam Puan (Opsiyonel / Sınav Sonuç Puanı)
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            value={mockForm.score || ''}
                            onChange={(e) => setMockForm({ ...mockForm, score: parseFloat(e.target.value) || 0 })}
                            placeholder="Örn: 468.50"
                            className="w-full p-2.5 bg-stone-50 border border-stone-300 rounded-lg text-xs font-bold text-slate-900"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                            Açıklama / Hedef Notu
                          </label>
                          <input
                            type="text"
                            value={mockForm.notes}
                            onChange={(e) => setMockForm({ ...mockForm, notes: e.target.value })}
                            placeholder="Matematik süresini iyi yetiştirdim"
                            className="w-full p-2.5 bg-stone-50 border border-stone-300 rounded-lg text-xs text-slate-900"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="submit"
                          className="px-6 py-2.5 bg-[#C5A059] hover:bg-[#b08d4b] text-slate-950 font-bold text-xs uppercase tracking-wider rounded-lg shadow-md transition-all cursor-pointer"
                        >
                          Deneme Sonucunu Kaydet
                        </button>
                      </div>

                    </form>
                  </div>

                  {/* Past Mock Exams Table */}
                  {(() => {
                    const myMockLogs = mockLogs.filter(
                      m => normalizeUsername(m.studentUsername) === normalizeUsername(currentStudent.username)
                    );
                    return (
                      <div className="bg-white p-6 rounded-2xl shadow-md border border-stone-200">
                        <h4 className="font-serif font-bold text-lg text-slate-900 mb-4 flex items-center justify-between">
                          <span>Geçmiş Deneme Sınavı Sonuçlarım</span>
                          <span className="text-xs text-slate-500 font-normal font-sans">
                            Toplam {myMockLogs.length} Deneme
                          </span>
                        </h4>

                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-stone-100 text-slate-700 uppercase font-bold border-b border-stone-200">
                              <tr>
                                <th className="p-3">Tarih</th>
                                <th className="p-3">Deneme Sınavı</th>
                                <th className="p-3">Ders Netleri</th>
                                <th className="p-3">Toplam Net</th>
                                <th className="p-3">Puan</th>
                                <th className="p-3">Notlar</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-200">
                              {myMockLogs.map((m) => (
                                <tr key={m.id} className="hover:bg-stone-50">
                                  <td className="p-3 font-bold text-slate-900">{m.date}</td>
                                  <td className="p-3 font-bold text-[#C5A059]">{m.examName}</td>
                                  <td className="p-3">
                                    <div className="flex flex-wrap gap-1">
                                      {Object.entries(m.subjectNets || {}).map(([sub, net]) => (
                                        <span key={sub} className="bg-stone-100 border border-stone-300 text-slate-800 text-[10px] px-1.5 py-0.5 rounded">
                                          {sub}: <strong>{net}</strong>
                                        </span>
                                      ))}
                                    </div>
                                  </td>
                                  <td className="p-3 font-black text-emerald-700 text-sm">
                                    {m.totalNet} Net
                                  </td>
                                  <td className="p-3 font-extrabold text-slate-900">
                                    {m.score} Puan
                                  </td>
                                  <td className="p-3 text-slate-500 max-w-xs truncate">{m.notes || '-'}</td>
                                </tr>
                              ))}
                              {myMockLogs.length === 0 && (
                                <tr>
                                  <td colSpan={6} className="p-8 text-center text-slate-400">
                                    Henüz deneme sınavı sonucunuz bulunmamaktadır.
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    );
                  })()}

                </div>
              )}

              {/* TAB 4: MÜFREDAT & KONU TAKİBİ */}
              {studentActiveTab === 'mufredat' && (
                <div className="bg-white p-6 rounded-2xl shadow-md border border-stone-200 space-y-6">
                  <div>
                    <h4 className="font-serif font-bold text-xl text-slate-900 flex items-center justify-between">
                      <span>{currentStudent.studentClass} Müfredat ve Konu İlerleme Cetveli</span>
                      <span className="text-xs bg-amber-100 text-amber-900 font-extrabold px-3 py-1 rounded-full border border-amber-300">
                        Tamamlanan Konular: {completedTopics.length}
                      </span>
                    </h4>
                    <p className="text-xs text-slate-500 mt-1">
                      Çalıştığınız ve bitirdiğiniz konuları işaretleyiniz. Gamze Hanım bu ilerlemenizi canlı takip edebilmektedir.
                    </p>
                  </div>

                  <div className="space-y-6">
                    {(CURRICULUM_DATA[getGroupKey(currentStudent.studentClass)] || []).map((subjectObj) => {
                      const completedInSub = subjectObj.topics.filter(t => completedTopics.includes(`${subjectObj.subject}__${t}`)).length;
                      const subPercent = Math.round((completedInSub / subjectObj.topics.length) * 100) || 0;

                      return (
                        <div key={subjectObj.subject} className="border border-stone-200 rounded-xl p-4 bg-stone-50">
                          <div className="flex items-center justify-between mb-3">
                            <h5 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                              <BookOpen className="w-4 h-4 text-[#C5A059]" />
                              {subjectObj.subject}
                            </h5>
                            <div className="flex items-center gap-2">
                              <div className="w-28 bg-stone-200 h-2 rounded-full overflow-hidden">
                                <div 
                                  className="bg-emerald-500 h-full transition-all duration-300"
                                  style={{ width: `${subPercent}%` }}
                                />
                              </div>
                              <span className="text-xs font-bold text-emerald-700">{subPercent}%</span>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                            {subjectObj.topics.map((topicName) => {
                              const topicKey = `${subjectObj.subject}__${topicName}`;
                              const isDone = completedTopics.includes(topicKey);

                              return (
                                <button
                                  key={topicName}
                                  type="button"
                                  onClick={() => handleToggleTopicProgress(topicKey)}
                                  className={`p-2.5 rounded-lg border text-left text-xs transition-all flex items-center gap-2 cursor-pointer ${
                                    isDone 
                                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-bold' 
                                      : 'bg-white border-stone-200 text-slate-700 hover:border-amber-400'
                                  }`}
                                >
                                  <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                                    isDone ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-stone-400'
                                  }`}>
                                    {isDone && <Check className="w-3 h-3 stroke-[3]" />}
                                  </div>
                                  <span className="truncate">{topicName}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

            </div>
          )}

          {/* ========================================================================= */}
          {/* 3. COACH DASHBOARD (GAMZE HANIM YÖNETİCİ MODU)                            */}
          {/* ========================================================================= */}
          {userRole === 'coach' && (
            <div className="space-y-6">

              {dataLoadError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold rounded-xl flex items-center justify-between gap-2">
                  <span>{dataLoadError}</span>
                  <button
                    onClick={() => loadAllData()}
                    className="px-3 py-1 bg-rose-600 text-white rounded-lg text-[11px] font-bold cursor-pointer shrink-0"
                  >
                    Tekrar Dene
                  </button>
                </div>
              )}
              
              {/* Coach Summary Cards Header */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                {/* Gelen Başvurular Summary Card */}
                <div 
                  onClick={() => setCoachActiveTab('basvurular')}
                  className="bg-white p-3.5 rounded-xl shadow-xs border-2 border-emerald-500/40 hover:border-emerald-600 transition-all cursor-pointer flex items-center gap-2.5 group"
                >
                  <div className="p-2.5 bg-emerald-100 text-emerald-800 rounded-lg shrink-0 group-hover:scale-105 transition-transform">
                    <Mail className="w-5 h-5 text-emerald-700" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] text-emerald-900 font-extrabold uppercase truncate block">Başvurular</span>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <h4 className="text-xl font-black text-slate-900 leading-none">{inquiriesList.length}</h4>
                      {inquiriesList.filter(i => i.status === 'Yeni').length > 0 && (
                        <span className="bg-rose-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full animate-pulse">
                          {inquiriesList.filter(i => i.status === 'Yeni').length} Yeni
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="bg-white p-3.5 rounded-xl shadow-xs border border-stone-200 flex items-center gap-2.5">
                  <div className="p-2.5 bg-amber-100 text-[#C5A059] rounded-lg shrink-0">
                    <User className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] text-slate-500 font-bold uppercase truncate block">Öğrenciler</span>
                    <h4 className="text-xl font-black text-slate-900 leading-none mt-0.5">{studentsList.length}</h4>
                  </div>
                </div>

                <div className="bg-white p-3.5 rounded-xl shadow-xs border border-stone-200 flex items-center gap-2.5">
                  <div className="p-2.5 bg-emerald-100 text-emerald-700 rounded-lg shrink-0">
                    <Users className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] text-slate-500 font-bold uppercase truncate block">Veliler</span>
                    <h4 className="text-xl font-black text-slate-900 leading-none mt-0.5">{parentsList.length}</h4>
                  </div>
                </div>

                <div className="bg-white p-3.5 rounded-xl shadow-xs border border-stone-200 flex items-center gap-2.5">
                  <div className="p-2.5 bg-blue-100 text-blue-600 rounded-lg shrink-0">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] text-slate-500 font-bold uppercase truncate block">Günlük Çalışma</span>
                    <h4 className="text-xl font-black text-slate-900 leading-none mt-0.5">{dailyLogs.length}</h4>
                  </div>
                </div>

                <div className="bg-white p-3.5 rounded-xl shadow-xs border border-stone-200 flex items-center gap-2.5">
                  <div className="p-2.5 bg-purple-100 text-purple-600 rounded-lg shrink-0">
                    <BarChart2 className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] text-slate-500 font-bold uppercase truncate block">Denemeler</span>
                    <h4 className="text-xl font-black text-slate-900 leading-none mt-0.5">{mockLogs.length}</h4>
                  </div>
                </div>

                <div className="bg-white p-3.5 rounded-xl shadow-xs border border-stone-200 flex items-center gap-2.5">
                  <div className="p-2.5 bg-teal-100 text-teal-700 rounded-lg shrink-0">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] text-slate-500 font-bold uppercase truncate block">Kitap Kaydı</span>
                    <h4 className="text-xl font-black text-slate-900 leading-none mt-0.5">{bookLogs.length}</h4>
                  </div>
                </div>

                <div className="bg-white p-3.5 rounded-xl shadow-xs border border-stone-200 flex items-center gap-2.5">
                  <div className="p-2.5 bg-rose-100 text-rose-600 rounded-lg shrink-0">
                    <HeartPulse className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] text-slate-500 font-bold uppercase truncate block">Egzersizler</span>
                    <h4 className="text-xl font-black text-slate-900 leading-none mt-0.5">{exerciseLogs.length}</h4>
                  </div>
                </div>
              </div>

              {/* Coach Nav Tabs */}
              <div className="flex overflow-x-auto no-scrollbar scrollbar-none bg-white p-1.5 rounded-xl shadow border border-stone-200 gap-1.5 snap-x">
                <button
                  onClick={() => setCoachActiveTab('basvurular')}
                  className={`shrink-0 min-w-max py-2 sm:py-2.5 px-3 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    coachActiveTab === 'basvurular'
                      ? 'bg-emerald-700 text-white shadow'
                      : 'text-slate-700 hover:text-slate-900 hover:bg-stone-50'
                  }`}
                >
                  <Mail className="w-4 h-4 text-emerald-300 shrink-0" />
                  <span>Gelen Başvurular</span>
                  {inquiriesList.filter(i => i.status === 'Yeni').length > 0 && (
                    <span className="bg-rose-600 text-white font-black text-[9px] px-1.5 py-0.5 rounded-full animate-pulse ml-0.5">
                      {inquiriesList.filter(i => i.status === 'Yeni').length} Yeni
                    </span>
                  )}
                </button>

                <button
                  onClick={() => setCoachActiveTab('ogrenciler')}
                  className={`shrink-0 min-w-max py-2 sm:py-2.5 px-3 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    coachActiveTab === 'ogrenciler'
                      ? 'bg-slate-900 text-white shadow'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-stone-50'
                  }`}
                >
                  <User className="w-4 h-4 text-[#C5A059] shrink-0" />
                  <span>Öğrenci Yönetimi</span>
                </button>

                <button
                  onClick={() => setCoachActiveTab('veliler')}
                  className={`shrink-0 min-w-max py-2 sm:py-2.5 px-3 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    coachActiveTab === 'veliler'
                      ? 'bg-slate-900 text-white shadow'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-stone-50'
                  }`}
                >
                  <Users className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Veli Yönetimi</span>
                </button>

                <button
                  onClick={() => setCoachActiveTab('ders_programi')}
                  className={`shrink-0 min-w-max py-2 sm:py-2.5 px-3 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    coachActiveTab === 'ders_programi'
                      ? 'bg-slate-900 text-white shadow'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-stone-50'
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-[#C5A059] shrink-0" />
                  <span>Ders Programı Robotu</span>
                </button>

                <button
                  onClick={() => setCoachActiveTab('konu_raporlari')}
                  className={`shrink-0 min-w-max py-2 sm:py-2.5 px-3 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    coachActiveTab === 'konu_raporlari'
                      ? 'bg-slate-900 text-white shadow'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-stone-50'
                  }`}
                >
                  <BarChart2 className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span>Konu & Sütun Analizi</span>
                </button>

                <button
                  onClick={() => setCoachActiveTab('kitap_okuma')}
                  className={`shrink-0 min-w-max py-2 sm:py-2.5 px-3 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    coachActiveTab === 'kitap_okuma'
                      ? 'bg-slate-900 text-white shadow'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-stone-50'
                  }`}
                >
                  <BookOpen className="w-4 h-4 text-teal-400 shrink-0" />
                  <span>Kitap Okuma Takibi</span>
                </button>

                <button
                  onClick={() => setCoachActiveTab('gunluk_rapor')}
                  className={`shrink-0 min-w-max py-2 sm:py-2.5 px-3 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    coachActiveTab === 'gunluk_rapor'
                      ? 'bg-slate-900 text-white shadow'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-stone-50'
                  }`}
                >
                  <Calendar className="w-4 h-4 text-[#C5A059] shrink-0" />
                  <span>Günlük Çalışmalar</span>
                </button>

                <button
                  onClick={() => setCoachActiveTab('deneme_rapor')}
                  className={`shrink-0 min-w-max py-2 sm:py-2.5 px-3 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    coachActiveTab === 'deneme_rapor'
                      ? 'bg-slate-900 text-white shadow'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-stone-50'
                  }`}
                >
                  <TrendingUp className="w-4 h-4 text-purple-400 shrink-0" />
                  <span>Deneme Sınavları</span>
                </button>

                <button
                  onClick={() => setCoachActiveTab('egzersiz_raporu')}
                  className={`shrink-0 min-w-max py-2 sm:py-2.5 px-3 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    coachActiveTab === 'egzersiz_raporu'
                      ? 'bg-slate-900 text-white shadow'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-stone-50'
                  }`}
                >
                  <HeartPulse className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>Egzersiz Raporları</span>
                </button>
              </div>

              {/* COACH TAB 0: GELEN BAŞVURULAR (ÖN GÖRÜŞME TALEPLERİ) */}
              {coachActiveTab === 'basvurular' && (
                <div className="space-y-6">
                  {/* Success Alert */}
                  {inquiryMgmtMsg && (
                    <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl flex items-center gap-3 shadow-xs">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      <span className="text-xs sm:text-sm font-bold">{inquiryMgmtMsg}</span>
                    </div>
                  )}

                  {/* Quick Stat Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs flex items-center gap-3 text-left">
                      <div className="p-2.5 bg-blue-50 text-blue-700 rounded-xl shrink-0">
                        <Users className="w-5 h-5" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider truncate">Toplam Başvuru</span>
                        <span className="text-xl font-black text-slate-800">{inquiriesList.length}</span>
                      </div>
                    </div>

                    <div className="bg-white p-4 rounded-2xl border border-rose-200 shadow-xs flex items-center gap-3 text-left">
                      <div className="p-2.5 bg-rose-50 text-rose-700 rounded-xl shrink-0 animate-pulse">
                        <AlertCircle className="w-5 h-5" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-[10px] font-bold text-rose-500 uppercase tracking-wider truncate">Bekleyen Yeni</span>
                        <span className="text-xl font-black text-rose-700">
                          {inquiriesList.filter(i => i.status === 'Yeni').length}
                        </span>
                      </div>
                    </div>

                    <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs flex items-center gap-3 text-left">
                      <div className="p-2.5 bg-emerald-50 text-emerald-700 rounded-xl shrink-0">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider truncate">Görüşülenler</span>
                        <span className="text-xl font-black text-slate-800">
                          {inquiriesList.filter(i => i.status === 'Görüşüldü').length}
                        </span>
                      </div>
                    </div>

                    <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs flex items-center gap-3 text-left">
                      <div className="p-2.5 bg-stone-100 text-stone-600 rounded-xl shrink-0">
                        <Bookmark className="w-5 h-5" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider truncate">Arşivlenen</span>
                        <span className="text-xl font-black text-slate-800">
                          {inquiriesList.filter(i => i.status === 'Arşivlendi').length}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Controls: Search, Filter, Status */}
                  <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                    {/* Status Tabs */}
                    <div className="flex flex-wrap gap-1">
                      {(['Tümü', 'Yeni', 'Görüşüldü', 'Arşivlendi'] as const).map((st) => (
                        <button
                          key={st}
                          onClick={() => setInquiryFilter(st)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            inquiryFilter === st
                              ? 'bg-emerald-700 text-white shadow-xs'
                              : 'bg-stone-100 text-slate-600 hover:bg-stone-200'
                          }`}
                        >
                          {st}
                          {st === 'Yeni' && inquiriesList.filter(i => i.status === 'Yeni').length > 0 && (
                            <span className="ml-1.5 px-1.5 py-0.2 bg-rose-600 text-white rounded-full text-[9px] font-black">
                              {inquiriesList.filter(i => i.status === 'Yeni').length}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>

                    {/* Search Bar */}
                    <div className="relative flex-1 sm:max-w-xs">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="İsim, telefon veya mesajda ara..."
                        value={inquirySearch}
                        onChange={(e) => setInquirySearch(e.target.value)}
                        className="w-full pl-9 pr-3 py-1.5 bg-stone-50 border border-stone-200 rounded-lg text-xs focus:outline-none focus:border-emerald-600 focus:bg-white transition-all"
                      />
                    </div>
                  </div>

                  {/* Inquiries Cards List */}
                  {(() => {
                    const filtered = inquiriesList.filter(inq => {
                      if (!inq) return false;
                      const matchesStatus = inquiryFilter === 'Tümü' || inq.status === inquiryFilter;
                      const q = inquirySearch.toLowerCase().trim();
                      if (!q) return matchesStatus;
                      const fullName = (inq.fullName || '').toLowerCase();
                      const phone = (inq.phone || '').toLowerCase();
                      const email = (inq.email || '').toLowerCase();
                      const sClass = (inq.studentClass || '').toLowerCase();
                      const serv = (inq.selectedService || '').toLowerCase();
                      const msg = (inq.message || '').toLowerCase();
                      const matchesSearch = fullName.includes(q) || phone.includes(q) || email.includes(q) || sClass.includes(q) || serv.includes(q) || msg.includes(q);
                      return matchesStatus && matchesSearch;
                    });

                    if (filtered.length === 0) {
                      return (
                        <div className="bg-white p-12 rounded-2xl border-2 border-dashed border-stone-200 text-center space-y-3">
                          <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                            <Mail className="w-6 h-6" />
                          </div>
                          <h4 className="font-serif font-bold text-slate-900 text-base">Başvuru Bulunamadı</h4>
                          <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                            {inquirySearch ? 'Arama kriterlerinize uygun başvuru kaydı bulunmamaktadır.' : 'Seçtiğiniz filtrede henüz başvuru kaydı yok. Yeni başvurular anında burada listelenir.'}
                          </p>
                        </div>
                      );
                    }

                    return (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {filtered.map((inq) => {
                          const cleanPhone = (inq.phone || '').replace(/\D/g, '');
                          const waPhone = cleanPhone.startsWith('90') ? cleanPhone : cleanPhone.startsWith('0') ? `90${cleanPhone.slice(1)}` : `90${cleanPhone}`;
                          const waMessage = encodeURIComponent(`Merhaba ${inq.fullName}, Gamze Tosun Eğitim Danışmanlığı web sitemiz üzerinden ilettiğiniz danışmanlık başvurunuz için ulaşıyorum.`);
                          const isAlreadyStudent = studentsList.some(s => s.fullName.toLowerCase().trim() === inq.fullName.toLowerCase().trim());

                          return (
                            <div 
                              key={inq.id} 
                              className={`bg-white rounded-2xl p-5 border shadow-xs space-y-4 text-left transition-all relative ${
                                inq.status === 'Yeni' ? 'border-emerald-300 ring-2 ring-emerald-500/10' : 'border-stone-200'
                              }`}
                            >
                              {/* Header: Name, ID, Badges */}
                              <div className="flex items-start justify-between gap-3 border-b border-stone-100 pb-3">
                                <div>
                                  <div className="flex items-center gap-2">
                                    <h4 className="font-serif font-black text-slate-900 text-base leading-tight">
                                      {inq.fullName}
                                    </h4>
                                    {inq.status === 'Yeni' && (
                                      <span className="bg-rose-600 text-white text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider animate-pulse">
                                        Yeni
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-400 font-mono">
                                    <span>ID: #{inq.id}</span>
                                    <span>•</span>
                                    <span className="flex items-center gap-1 font-sans">
                                      <Calendar className="w-3 h-3" />
                                      {inq.createdAt}
                                    </span>
                                  </div>
                                </div>

                                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-extrabold shrink-0 ${
                                  inq.status === 'Yeni'
                                    ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                    : inq.status === 'Görüşüldü'
                                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                    : 'bg-stone-200 text-stone-700 border border-stone-300'
                                }`}>
                                  {inq.status}
                                </span>
                              </div>

                              {/* Class & Service Badges */}
                              <div className="flex flex-wrap gap-2">
                                <span className="text-[11px] font-black text-slate-800 bg-stone-100 px-3 py-1 rounded-lg border border-stone-200">
                                  🎓 {inq.studentClass || 'Sınıf Belirtilmedi'}
                                </span>
                                <span className="text-[11px] font-black text-emerald-800 bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-200">
                                  ⭐ {inq.selectedService || 'Öğrenci Koçluğu'}
                                </span>
                              </div>

                              {/* Candidate Message & Study Goals */}
                              {inq.message && (
                                <div className="bg-stone-50 rounded-xl p-3.5 border border-stone-200/60 space-y-1">
                                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">
                                    Öğrencinin Hedefi ve Mesajı
                                  </span>
                                  <p className="text-xs text-slate-700 leading-relaxed font-medium">
                                    "{inq.message}"
                                  </p>
                                </div>
                              )}

                              {/* Contact Details & Quick Call Buttons */}
                              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                                <a
                                  href={`tel:${cleanPhone}`}
                                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 bg-emerald-700 hover:bg-emerald-800 active:scale-95 text-white rounded-xl text-xs font-bold transition-all shadow-xs"
                                  title="Adayı Hemen Ara"
                                >
                                  <Phone className="w-3.5 h-3.5" />
                                  <span>Hemen Ara</span>
                                </a>

                                <a
                                  href={`https://api.whatsapp.com/send?phone=${waPhone}&text=${waMessage}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white rounded-xl text-xs font-bold transition-all shadow-xs"
                                  title="WhatsApp ile Mesaj Gönder"
                                >
                                  <MessageSquare className="w-3.5 h-3.5" />
                                  <span>WhatsApp</span>
                                </a>

                                {inq.email ? (
                                  <a
                                    href={`mailto:${inq.email}`}
                                    className="col-span-2 sm:col-span-1 flex items-center justify-center gap-1.5 py-2.5 px-3 bg-slate-800 hover:bg-slate-900 active:scale-95 text-white rounded-xl text-xs font-bold transition-all shadow-xs"
                                    title="E-posta Gönder"
                                  >
                                    <Mail className="w-3.5 h-3.5" />
                                    <span>E-Posta</span>
                                  </a>
                                ) : (
                                  <div className="col-span-2 sm:col-span-1 flex items-center justify-center py-2.5 px-3 bg-stone-100 text-stone-400 rounded-xl text-xs font-medium">
                                    <span>E-Posta Yok</span>
                                  </div>
                                )}
                              </div>

                              {/* Action: Convert to Student & Status Toggle */}
                              <div className="pt-3 border-t border-stone-100 flex flex-col gap-2">
                                {!isAlreadyStudent ? (
                                  <button
                                    onClick={() => handleConvertInquiryToStudent(inq)}
                                    className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-[#C5A059] hover:brightness-105 active:scale-[0.99] text-slate-950 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-xs cursor-pointer transition-all"
                                    title="Bu başvuruyu doğrudan Koçluk Öğrenci Listesine hesap olarak aktarır"
                                  >
                                    <GraduationCap className="w-4 h-4 text-slate-950" />
                                    <span>Tek Tıkla Öğrenci Olarak Kaydet</span>
                                  </button>
                                ) : (
                                  <div className="p-2 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-center text-xs font-bold flex items-center justify-center gap-1.5">
                                    <Check className="w-4 h-4 text-emerald-600" />
                                    <span>Bu öğrenci zaten Koçluk Sisteminde kayıtlı</span>
                                  </div>
                                )}

                                <div className="flex items-center justify-between gap-1.5 pt-1">
                                  <div className="flex items-center gap-1">
                                    {inq.status !== 'Görüşüldü' && (
                                      <button
                                        onClick={() => handleUpdateInquiryStatus(inq.id, 'Görüşüldü')}
                                        className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-lg text-[11px] font-bold cursor-pointer transition-colors"
                                      >
                                        ✓ Görüşüldü Yap
                                      </button>
                                    )}
                                    {inq.status !== 'Arşivlendi' && (
                                      <button
                                        onClick={() => handleUpdateInquiryStatus(inq.id, 'Arşivlendi')}
                                        className="px-2.5 py-1.5 bg-stone-100 hover:bg-stone-200 text-slate-700 border border-stone-200 rounded-lg text-[11px] font-bold cursor-pointer transition-colors"
                                      >
                                        Arşive Al
                                      </button>
                                    )}
                                    {inq.status === 'Arşivlendi' && (
                                      <button
                                        onClick={() => handleUpdateInquiryStatus(inq.id, 'Yeni')}
                                        className="px-2.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg text-[11px] font-bold cursor-pointer transition-colors"
                                      >
                                        Yeniye Taşı
                                      </button>
                                    )}
                                  </div>

                                  <button
                                    onClick={() => handleDeleteInquiry(inq.id, inq.fullName)}
                                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg border border-rose-200 cursor-pointer transition-colors"
                                    title="Başvuruyu Sil"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* COACH TAB: DERS PROGRAMI ROBOTU */}
              {coachActiveTab === 'ders_programi' && (
                <div className="bg-white p-6 rounded-2xl shadow-md border border-stone-200">
                  <SchedulePlanner 
                    studentsList={studentsList}
                    initialSelectedUsername={selectedStudentForSchedule}
                    onScheduleSavedForStudent={async (username) => {
                      if (currentStudent && currentStudent.username === username) {
                        const sch = await dbGetStudentSchedule(username);
                        setStudentSchedule(sch);
                      }
                    }}
                  />
                </div>
              )}

              {/* COACH TAB 1: ÖĞRENCİ HESAP YÖNETİMİ */}
              {coachActiveTab === 'ogrenciler' && (
                <div className="space-y-6">
                  
                  {/* Create New Student Account */}
                  <div className="bg-white p-6 rounded-2xl shadow-md border border-stone-200">
                    <h4 className="font-serif font-bold text-lg text-slate-900 mb-4 flex items-center gap-2">
                      <Plus className="w-5 h-5 text-[#C5A059]" />
                      Yeni Öğrenci Hesabı Oluştur
                    </h4>

                    {studentMgmtMsg && (
                      <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-lg">
                        {studentMgmtMsg}
                      </div>
                    )}

                    <form onSubmit={handleCreateStudentSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                          Kullanıcı Adı
                        </label>
                        <input
                          type="text"
                          value={newStudentUsername}
                          onChange={(e) => setNewStudentUsername(e.target.value)}
                          placeholder="Örn: ahmet_lgs"
                          className="w-full p-2.5 bg-stone-50 border border-stone-300 rounded-lg text-xs font-bold text-slate-900"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                          Şifre
                        </label>
                        <input
                          type="text"
                          value={newStudentPassword}
                          onChange={(e) => setNewStudentPassword(e.target.value)}
                          placeholder="Örn: Ahmet123!"
                          className="w-full p-2.5 bg-stone-50 border border-stone-300 rounded-lg text-xs font-bold text-slate-900"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                          Öğrenci Adı Soyadı
                        </label>
                        <input
                          type="text"
                          value={newStudentFullName}
                          onChange={(e) => setNewStudentFullName(e.target.value)}
                          placeholder="Örn: Ahmet Yılmaz"
                          className="w-full p-2.5 bg-stone-50 border border-stone-300 rounded-lg text-xs font-bold text-slate-900"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                          Grubu / Sınıfı
                        </label>
                        <select
                          value={newStudentClass}
                          onChange={(e) => setNewStudentClass(e.target.value)}
                          className="w-full p-2.5 bg-stone-50 border border-stone-300 rounded-lg text-xs font-bold text-slate-900"
                        >
                          <option value="4. Sınıf (İlkokul)">4. Sınıf (İlkokul)</option>
                          <option value="8. Sınıf (LGS)">8. Sınıf (LGS)</option>
                          <option value="12. Sınıf (YKS)">12. Sınıf (YKS)</option>
                          <option value="Mezun (YKS)">Mezun (YKS)</option>
                        </select>
                      </div>

                      <div className="lg:col-span-4 flex justify-end">
                        <button
                          type="submit"
                          className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider rounded-lg shadow-md transition-all cursor-pointer"
                        >
                          Hesabı Tanımla ve Kaydet
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* Registered Students Table */}
                  <div className="bg-white p-6 rounded-2xl shadow-md border border-stone-200">
                    <h4 className="font-serif font-bold text-lg text-slate-900 mb-4 flex items-center justify-between">
                      <span>Tanımlı Öğrenci Hesapları</span>
                      <span className="text-xs text-slate-500 font-normal">
                        Gamze Hanım tarafından silinmedikçe veriler kalıcı olarak korunur.
                      </span>
                    </h4>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-stone-100 text-slate-700 uppercase font-bold border-b border-stone-200">
                          <tr>
                            <th className="p-3">Kullanıcı Adı</th>
                            <th className="p-3">Adı Soyadı</th>
                            <th className="p-3">Sınıfı / Grubu</th>
                            <th className="p-3">Kayıt Tarihi</th>
                            <th className="p-3 text-center">Öğrenci Takip & İşlemler</th>
                            <th className="p-3 text-right">Sil</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-200">
                          {studentsList.map((st) => (
                            <tr key={st.id} className="hover:bg-amber-50/40 transition-colors">
                              <td className="p-3 font-mono font-bold text-slate-900">{st.username}</td>
                              <td className="p-3 font-bold text-[#C5A059]">{st.fullName}</td>
                              <td className="p-3 text-slate-800">{st.studentClass}</td>
                              <td className="p-3 text-slate-500">{st.createdAt}</td>
                              <td className="p-3 text-center">
                                <div className="flex items-center justify-center gap-1.5 flex-wrap">
                                  <button
                                    onClick={() => {
                                      setSelectedStudentForPdf(st);
                                      setIsPdfModalOpen(true);
                                    }}
                                    className="px-2.5 py-1.5 bg-[#C5A059] hover:bg-[#b08d4b] text-slate-950 text-[11px] font-extrabold rounded-lg transition-all cursor-pointer flex items-center gap-1 shadow-xs"
                                    title="Öğrenci Gelişim Raporu İndir / Yazdır (PDF)"
                                  >
                                    <FileText className="w-3.5 h-3.5" />
                                    <span>Gelişim Raporu (PDF)</span>
                                  </button>

                                  <button
                                    onClick={() => {
                                      setSelectedStudentForSchedulePdf(st);
                                      setIsUploadSchedulePdfModalOpen(true);
                                    }}
                                    className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 text-[11px] font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1 shadow-xs"
                                    title="Öğrenciye hazırladığınız ders programını PDF olarak sisteme yükleyin"
                                  >
                                    <FileUp className="w-3.5 h-3.5 text-rose-600" />
                                    <span>PDF Program Yükle</span>
                                  </button>

                                  <button
                                    onClick={() => {
                                      setSelectedStudentForSchedule(st.username);
                                      setCoachActiveTab('ders_programi');
                                    }}
                                    className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-[#C5A059] text-[11px] font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1 shadow-xs"
                                    title="Ders Programını Görüntüle ve Düzenle"
                                  >
                                    <Sparkles className="w-3.5 h-3.5" />
                                    <span>Ders Programı</span>
                                  </button>

                                  <button
                                    onClick={() => {
                                      setSelectedStudentFilter(st.username);
                                      setCoachActiveTab('konu_raporlari');
                                    }}
                                    className="px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 text-[11px] font-bold rounded-lg border border-indigo-200 transition-all cursor-pointer flex items-center gap-1"
                                    title="Konu Bazlı Sütun Grafiği ve Kümülatif Analiz"
                                  >
                                    <BarChart2 className="w-3.5 h-3.5 text-indigo-600" />
                                    <span>Konu Analizi</span>
                                  </button>

                                  <button
                                    onClick={() => {
                                      setSelectedStudentFilter(st.username);
                                      setCoachActiveTab('gunluk_rapor');
                                    }}
                                    className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-bold rounded-lg border border-emerald-200 transition-all cursor-pointer flex items-center gap-1"
                                    title="Günlük Soru ve Çalışma Performansı"
                                  >
                                    <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                                    <span>Performans</span>
                                  </button>

                                  <button
                                    onClick={() => {
                                      setSelectedStudentFilter(st.username);
                                      setCoachActiveTab('deneme_rapor');
                                    }}
                                    className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-800 text-[11px] font-bold rounded-lg border border-blue-200 transition-all cursor-pointer flex items-center gap-1"
                                    title="Deneme Sınavı Raporları"
                                  >
                                    <BarChart2 className="w-3.5 h-3.5 text-blue-600" />
                                    <span>Denemeler</span>
                                  </button>

                                  <button
                                    onClick={() => setInspectingStudent(st)}
                                    className="px-2.5 py-1.5 bg-amber-100 hover:bg-amber-200 text-slate-900 text-[11px] font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1"
                                    title="Öğrenci Detay ve Durum Özeti"
                                  >
                                    <Eye className="w-3.5 h-3.5 text-amber-800" />
                                    <span>Takip Et</span>
                                  </button>
                                </div>
                              </td>
                              <td className="p-3 text-right">
                                <button
                                  onClick={() => handleDeleteStudentClick(st.id, st.fullName)}
                                  className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded transition-colors cursor-pointer"
                                  title="Öğrenciyi Sil"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Student Inspection / Tracking Modal */}
                  {inspectingStudent && (
                    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
                      <div className="bg-white rounded-2xl max-w-3xl w-full p-6 shadow-2xl border border-stone-200 space-y-6 animate-in fade-in zoom-in-95">
                        {/* Header */}
                        <div className="flex items-center justify-between border-b border-stone-200 pb-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-amber-100 text-[#C5A059] rounded-2xl flex items-center justify-center font-bold text-xl border border-amber-200">
                              {inspectingStudent.fullName.charAt(0)}
                            </div>
                            <div>
                              <h3 className="font-serif text-xl font-bold text-slate-900">{inspectingStudent.fullName}</h3>
                              <p className="text-xs text-slate-500">
                                Kullanıcı Adı: <span className="font-mono font-bold text-slate-800">@{inspectingStudent.username}</span> &bull; Grubu: <span className="font-bold text-[#C5A059]">{inspectingStudent.studentClass}</span>
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={() => setInspectingStudent(null)}
                            className="p-2 hover:bg-stone-100 rounded-xl text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>

                        {/* Summary Metrics */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          {(() => {
                            const studentDaily = dailyLogs.filter(d => d.studentUsername.toLowerCase() === inspectingStudent.username.toLowerCase());
                            const totalQuestions = studentDaily.reduce((acc, curr) => acc + (curr.solvedQuestions || 0), 0);
                            const totalMinutes = studentDaily.reduce((acc, curr) => acc + (curr.studyDurationMinutes || 0), 0);
                            const studentMocks = mockLogs.filter(m => m.studentUsername.toLowerCase() === inspectingStudent.username.toLowerCase());
                            const latestMock = studentMocks[0];
                            const studentExercises = exerciseLogs.filter(e => e.studentUsername.toLowerCase() === inspectingStudent.username.toLowerCase());

                            return (
                              <>
                                <div className="bg-stone-50 p-3.5 rounded-xl border border-stone-200">
                                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Toplam Soru</span>
                                  <span className="font-serif text-xl font-black text-slate-900">{totalQuestions}</span>
                                  <span className="text-[10px] text-slate-400 block font-medium">Çözülen Soru</span>
                                </div>
                                <div className="bg-stone-50 p-3.5 rounded-xl border border-stone-200">
                                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Çalışma Süresi</span>
                                  <span className="font-serif text-xl font-black text-slate-900">{Math.round(totalMinutes / 60)} sa {totalMinutes % 60} dk</span>
                                  <span className="text-[10px] text-slate-400 block font-medium">Toplam Oturum</span>
                                </div>
                                <div className="bg-stone-50 p-3.5 rounded-xl border border-stone-200">
                                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Son Deneme Net</span>
                                  <span className="font-serif text-xl font-black text-emerald-700">{latestMock ? `${latestMock.totalNet} Net` : 'Yok'}</span>
                                  <span className="text-[10px] text-slate-400 block font-medium">{latestMock ? latestMock.examName : 'Deneme yok'}</span>
                                </div>
                                <div className="bg-stone-50 p-3.5 rounded-xl border border-stone-200">
                                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Egzersiz Tamamlama</span>
                                  <span className="font-serif text-xl font-black text-[#C5A059]">{studentExercises.length} Log</span>
                                  <span className="text-[10px] text-slate-400 block font-medium">Nefes & Odak</span>
                                </div>
                              </>
                            );
                          })()}
                        </div>

                        {/* Direct Action Hub */}
                        <div className="p-4 bg-amber-50/50 rounded-xl border border-amber-200/80 space-y-3">
                          <h4 className="font-serif font-bold text-sm text-slate-900 flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-[#C5A059]" />
                            Öğrenci Takip & Yönlendirme Modülü
                          </h4>
                          <p className="text-xs text-slate-600">
                            Öğrencinin haftalık ders programını güncellemek, gelişim raporunu PDF olarak almak veya sütun analizlerini incelemek için aşağıdaki butonları kullanabilirsiniz:
                          </p>

                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-2 pt-2">
                            <button
                              onClick={() => {
                                setSelectedStudentForPdf(inspectingStudent);
                                setIsPdfModalOpen(true);
                                setInspectingStudent(null);
                              }}
                              className="py-2.5 px-3 bg-[#C5A059] hover:bg-[#b08d4b] text-slate-950 text-xs font-black rounded-xl shadow transition-all cursor-pointer flex items-center justify-center gap-1.5"
                            >
                              <FileText className="w-4 h-4" />
                              <span>Gelişim Raporu (PDF)</span>
                            </button>

                            <button
                              onClick={() => {
                                setSelectedStudentForSchedulePdf(inspectingStudent);
                                setIsUploadSchedulePdfModalOpen(true);
                                setInspectingStudent(null);
                              }}
                              className="py-2.5 px-3 bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 text-xs font-bold rounded-xl shadow transition-all cursor-pointer flex items-center justify-center gap-1.5"
                              title="Öğrenciye hazırladığınız ders programını PDF olarak sisteme yükleyin"
                            >
                              <FileUp className="w-4 h-4 text-rose-600" />
                              <span>Ders Programı Yükle (PDF)</span>
                            </button>

                            <button
                              onClick={() => {
                                setSelectedStudentForSchedule(inspectingStudent.username);
                                setCoachActiveTab('ders_programi');
                                setInspectingStudent(null);
                              }}
                              className="py-2.5 px-3 bg-[#2D2D2D] hover:bg-slate-900 text-[#C5A059] text-xs font-bold rounded-xl shadow transition-all cursor-pointer flex items-center justify-center gap-1.5"
                            >
                              <Calendar className="w-4 h-4" />
                              <span>Ders Programı</span>
                            </button>

                            <button
                              onClick={() => {
                                setSelectedStudentFilter(inspectingStudent.username);
                                setCoachActiveTab('konu_raporlari');
                                setInspectingStudent(null);
                              }}
                              className="py-2.5 px-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 text-xs font-bold rounded-xl border border-indigo-200 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                            >
                              <BarChart2 className="w-4 h-4 text-indigo-600" />
                              <span>Konu & Sütun Analizi</span>
                            </button>

                            <button
                              onClick={() => {
                                setSelectedStudentFilter(inspectingStudent.username);
                                setCoachActiveTab('gunluk_rapor');
                                setInspectingStudent(null);
                              }}
                              className="py-2.5 px-3 bg-white hover:bg-stone-100 text-slate-800 text-xs font-bold rounded-xl border border-stone-300 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                            >
                              <TrendingUp className="w-4 h-4 text-emerald-600" />
                              <span>Günlük Çalışmalar</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                </div>
              )}

              {/* COACH TAB: VELİ YÖNETİMİ */}
              {coachActiveTab === 'veliler' && (
                <ParentManagementTab
                  parents={parentsList}
                  students={studentsList}
                  onAddParent={async (newParent) => {
                    const created = await dbAddCoachingParent(newParent);
                    setParentsList(prev => [...prev, created]);
                  }}
                  onUpdateParent={async (id, updates) => {
                    await dbUpdateCoachingParent(id, updates);
                    setParentsList(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
                  }}
                  onDeleteParent={async (id, name) => {
                    if (confirm(`${name} isimli veli hesabını silmek istediğinize emin misiniz?`)) {
                      await dbDeleteCoachingParent(id);
                      setParentsList(prev => prev.filter(p => p.id !== id));
                    }
                  }}
                />
              )}

              {/* COACH TAB: KONU & SÜTUN GRAFİK ANALİZLERİ */}
              {coachActiveTab === 'konu_raporlari' && (
                <div className="bg-white p-6 rounded-2xl shadow-md border border-stone-200 space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-4">
                    <div>
                      <h4 className="font-serif font-bold text-lg text-slate-900 flex items-center gap-2">
                        <BarChart2 className="w-5 h-5 text-[#C5A059]" />
                        Öğrenci Konu Bazlı Kümülatif Soru & Süre Analizi
                      </h4>
                      <p className="text-xs text-slate-500 mt-1">
                        Öğrencilerin çalıştığı konuların toplam oturum sayısı, çalışma süresi, soru sayısı ve başarı oranlarını sütun grafiklerle takip edin.
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <Filter className="w-4 h-4 text-slate-400" />
                      <select
                        value={selectedStudentFilter}
                        onChange={(e) => setSelectedStudentFilter(e.target.value)}
                        className="p-2.5 bg-stone-50 border border-stone-300 rounded-lg text-xs font-bold text-slate-800"
                      >
                        <option value="all">Tüm Öğrencilerin Toplamı</option>
                        {studentsList.map((st) => (
                          <option key={st.username} value={st.username}>
                            {st.fullName} ({st.studentClass})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <TopicAnalyticsBarChart
                    logs={dailyLogs.filter(d => selectedStudentFilter === 'all' || d.studentUsername.toLowerCase() === selectedStudentFilter.toLowerCase())}
                    title={
                      selectedStudentFilter === 'all'
                        ? 'Tüm Öğrencilerin Konu Bazlı Toplam Çalışma & Soru Çözüm Analizi'
                        : `${studentsList.find(s => s.username === selectedStudentFilter)?.fullName || selectedStudentFilter} - Konu Bazlı Soru & Süre Grafiği`
                    }
                  />
                </div>
              )}

              {/* COACH TAB: KİTAP OKUMA TAKİBİ */}
              {coachActiveTab === 'kitap_okuma' && (
                <div className="bg-white p-6 rounded-2xl shadow-md border border-stone-200 space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-4">
                    <div>
                      <h4 className="font-serif font-bold text-lg text-slate-900 flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-[#C5A059]" />
                        Öğrencilerin Günlük Kitap Okuma Takip Raporları
                      </h4>
                      <p className="text-xs text-slate-500 mt-1">
                        Öğrencilerin okudukları kitaplar, sayfa sayıları, günlük okuma süreleri ve kitap hakkındaki özet/yorumları.
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <Filter className="w-4 h-4 text-slate-400" />
                      <select
                        value={selectedStudentFilter}
                        onChange={(e) => setSelectedStudentFilter(e.target.value)}
                        className="p-2.5 bg-stone-50 border border-stone-300 rounded-lg text-xs font-bold text-slate-800"
                      >
                        <option value="all">Tüm Öğrenciler</option>
                        {studentsList.map((st) => (
                          <option key={st.username} value={st.username}>
                            {st.fullName} ({st.studentClass})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Summary Metric Cards for Books */}
                  {(() => {
                    const filteredBooks = bookLogs.filter(b => selectedStudentFilter === 'all' || b.studentUsername.toLowerCase() === selectedStudentFilter.toLowerCase());
                    const totalPages = filteredBooks.reduce((acc, curr) => acc + (curr.pagesRead || 0), 0);
                    const totalDuration = filteredBooks.reduce((acc, curr) => acc + (curr.durationMinutes || 0), 0);
                    const uniqueBooks = new Set(filteredBooks.map(b => b.bookTitle.toLowerCase().trim())).size;

                    return (
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <div className="bg-stone-50 p-4 rounded-xl border border-stone-200">
                          <span className="text-[10px] uppercase font-bold text-slate-500 block">Okunan Toplam Sayfa</span>
                          <span className="font-serif text-2xl font-black text-slate-900">{totalPages.toLocaleString('tr-TR')} Sayfa</span>
                        </div>
                        <div className="bg-stone-50 p-4 rounded-xl border border-stone-200">
                          <span className="text-[10px] uppercase font-bold text-slate-500 block">Toplam Okuma Süresi</span>
                          <span className="font-serif text-2xl font-black text-[#C5A059]">{Math.round(totalDuration / 60)} sa {totalDuration % 60} dk</span>
                        </div>
                        <div className="bg-stone-50 p-4 rounded-xl border border-stone-200">
                          <span className="text-[10px] uppercase font-bold text-slate-500 block">Farklı Kitap Çeşidi</span>
                          <span className="font-serif text-2xl font-black text-teal-700">{uniqueBooks} Kitap</span>
                        </div>
                        <div className="bg-stone-50 p-4 rounded-xl border border-stone-200">
                          <span className="text-[10px] uppercase font-bold text-slate-500 block">Toplam Okuma Oturumu</span>
                          <span className="font-serif text-2xl font-black text-indigo-700">{filteredBooks.length} Kayıt</span>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Book Logs Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-stone-100 text-slate-700 uppercase font-bold border-b border-stone-200">
                        <tr>
                          <th className="p-3">Tarih</th>
                          <th className="p-3">Öğrenci</th>
                          <th className="p-3">Kitap Adı</th>
                          <th className="p-3">Yazar</th>
                          <th className="p-3">Okunan Sayfa</th>
                          <th className="p-3">Süre</th>
                          <th className="p-3">Özet & Düşünceler</th>
                          <th className="p-3 text-right">İşlem</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-200">
                        {bookLogs
                          .filter(b => selectedStudentFilter === 'all' || b.studentUsername.toLowerCase() === selectedStudentFilter.toLowerCase())
                          .map((log) => (
                            <tr key={log.id} className="hover:bg-stone-50">
                              <td className="p-3 font-bold text-slate-900">{log.date}</td>
                              <td className="p-3 font-bold text-[#C5A059]">{log.studentFullName || log.studentUsername}</td>
                              <td className="p-3 font-bold text-slate-900">{log.bookTitle}</td>
                              <td className="p-3 text-slate-600">{log.author || '-'}</td>
                              <td className="p-3 font-extrabold text-teal-700">{log.pagesRead} Sayfa</td>
                              <td className="p-3 font-bold text-slate-700">{log.durationMinutes} dk</td>
                              <td className="p-3 text-slate-600 max-w-xs truncate">{log.summaryNotes || '-'}</td>
                              <td className="p-3 text-right">
                                <button
                                  onClick={async () => {
                                    if (confirm('Bu kitap okuma kaydını silmek istediğinize emin misiniz?')) {
                                      await dbDeleteBookReadingLog(log.id);
                                      setBookLogs(prev => prev.filter(b => b.id !== log.id));
                                    }
                                  }}
                                  className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded transition-colors cursor-pointer"
                                  title="Kaydı Sil"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        {bookLogs.filter(b => selectedStudentFilter === 'all' || b.studentUsername.toLowerCase() === selectedStudentFilter.toLowerCase()).length === 0 && (
                          <tr>
                            <td colSpan={8} className="p-8 text-center text-slate-400">
                              Kayıtlı kitap okuma oturumu bulunmamaktadır.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* COACH TAB 2: EGZERSİZ RAPORLARI */}
              {coachActiveTab === 'egzersiz_raporu' && (
                <div className="bg-white p-6 rounded-2xl shadow-md border border-stone-200 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h4 className="font-serif font-bold text-lg text-slate-900">
                      Öğrenci Kaygı & Hızlı Okuma Egzersiz Raporları
                    </h4>

                    {/* Filter by student */}
                    <div className="flex items-center gap-2">
                      <Filter className="w-4 h-4 text-slate-400" />
                      <select
                        value={selectedStudentFilter}
                        onChange={(e) => setSelectedStudentFilter(e.target.value)}
                        className="p-2 bg-stone-50 border border-stone-300 rounded text-xs font-bold text-slate-800"
                      >
                        <option value="all">Tüm Öğrenciler</option>
                        {studentsList.map((st) => (
                          <option key={st.username} value={st.username}>
                            {st.fullName} ({st.username})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-stone-100 text-slate-700 uppercase font-bold border-b border-stone-200">
                        <tr>
                          <th className="p-3">Tarih</th>
                          <th className="p-3">Öğrenci</th>
                          <th className="p-3">Egzersiz Türü</th>
                          <th className="p-3">Kategori</th>
                          <th className="p-3">Süre</th>
                          <th className="p-3">Skor / WPM</th>
                          <th className="p-3 text-right">İşlem</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-200">
                        {exerciseLogs
                          .filter(l => selectedStudentFilter === 'all' || l.studentUsername.toLowerCase() === selectedStudentFilter.toLowerCase())
                          .map((log) => (
                            <tr key={log.id} className="hover:bg-stone-50">
                              <td className="p-3 font-bold text-slate-900">{log.date}</td>
                              <td className="p-3 font-bold text-[#C5A059]">{log.studentFullName || log.studentUsername}</td>
                              <td className="p-3 font-semibold text-slate-800">{log.exerciseTitle}</td>
                              <td className="p-3 text-slate-600">{log.categoryLabel || 'Egzersiz'}</td>
                              <td className="p-3 text-slate-700">{log.durationSeconds} sn</td>
                              <td className="p-3 font-extrabold text-emerald-700">{log.score || log.wpm} Puan</td>
                              <td className="p-3 text-right">
                                <button
                                  onClick={() => handleDeleteExerciseLogClick(log.id)}
                                  className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded transition-colors cursor-pointer"
                                  title="Kaydı Sil"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        {exerciseLogs.length === 0 && (
                          <tr>
                            <td colSpan={7} className="p-8 text-center text-slate-400">
                              Henüz egzersiz performans kaydı bulunmamaktadır.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* COACH TAB 3: GÜNLÜK ÇALIŞMA RAPORLARI */}
              {coachActiveTab === 'gunluk_rapor' && (() => {
                // Include all registered students PLUS any extra usernames found in historical logs
                const studentOptionMap = new Map<string, string>();
                studentsList.forEach(st => {
                  const key = normalizeUsername(st.username);
                  if (key) studentOptionMap.set(key, `${st.fullName} (${st.username})`);
                });
                dailyLogs.forEach(log => {
                  const key = normalizeUsername(log.studentUsername);
                  if (key && !studentOptionMap.has(key)) {
                    studentOptionMap.set(key, `${log.studentFullName || log.studentUsername} (${log.studentUsername})`);
                  }
                });
                const studentOptions = Array.from(studentOptionMap.entries());

                const q = dailyLogsSearch.trim().toLowerCase();
                const filteredDailyLogs = dailyLogs.filter(l => {
                  const matchStudent = selectedStudentFilter === 'all' || normalizeUsername(l.studentUsername) === normalizeUsername(selectedStudentFilter);
                  if (!matchStudent) return false;
                  if (!q) return true;
                  return (
                    (l.studentFullName || '').toLowerCase().includes(q) ||
                    (l.studentUsername || '').toLowerCase().includes(q) ||
                    (l.subject || '').toLowerCase().includes(q) ||
                    (l.topic || '').toLowerCase().includes(q) ||
                    (l.date || '').toLowerCase().includes(q) ||
                    (l.notes || '').toLowerCase().includes(q)
                  );
                });

                const visibleDailyLogs = filteredDailyLogs.slice(0, dailyLogsVisibleCount);
                const hasMore = filteredDailyLogs.length > visibleDailyLogs.length;

                return (
                  <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-md border border-stone-200 space-y-4">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                      <div>
                        <h4 className="font-serif font-bold text-lg text-slate-900 flex flex-wrap items-center gap-2">
                          <span>Öğrencilerin Günlük Çalışma Raporları</span>
                          <span className="text-[11px] font-sans font-bold bg-amber-100 text-amber-900 border border-amber-200 px-2 py-0.5 rounded-full">
                            {filteredDailyLogs.length} Kayıt
                          </span>
                        </h4>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Gösterilen: {visibleDailyLogs.length} / {filteredDailyLogs.length} kayıt
                          {lastSyncedAt ? ` · Son güncelleme: ${lastSyncedAt}` : ''}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <div className="relative flex-1 sm:flex-initial min-w-[180px]">
                          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            value={dailyLogsSearch}
                            onChange={(e) => {
                              setDailyLogsSearch(e.target.value);
                              setDailyLogsVisibleCount(50);
                            }}
                            placeholder="Öğrenci, ders, konu, tarih..."
                            className="w-full pl-8 pr-2.5 py-2 bg-stone-50 border border-stone-300 rounded text-xs text-slate-800"
                          />
                        </div>

                        <div className="flex items-center gap-1.5">
                          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
                          <select
                            value={selectedStudentFilter}
                            onChange={(e) => {
                              setSelectedStudentFilter(e.target.value);
                              setDailyLogsVisibleCount(50);
                            }}
                            className="p-2 bg-stone-50 border border-stone-300 rounded text-xs font-bold text-slate-800"
                          >
                            <option value="all">Tüm Öğrenciler ({dailyLogs.length})</option>
                            {studentOptions.map(([key, label]) => (
                              <option key={key} value={key}>
                                {label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <button
                          onClick={() => loadAllData()}
                          disabled={isRefreshingData}
                          className="flex items-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-800 text-[#C5A059] text-xs font-bold rounded transition-colors cursor-pointer disabled:opacity-60"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingData ? 'animate-spin' : ''}`} />
                          <span>Yenile</span>
                        </button>
                      </div>
                    </div>

                    {isRefreshingData && dailyLogs.length === 0 ? (
                      <div className="p-10 text-center text-slate-500 text-sm font-medium flex flex-col items-center gap-2">
                        <RefreshCw className="w-6 h-6 animate-spin text-[#C5A059]" />
                        <span>Çalışma kayıtları yükleniyor...</span>
                      </div>
                    ) : filteredDailyLogs.length === 0 ? (
                      <div className="p-10 text-center text-slate-400 text-sm bg-stone-50 rounded-xl border border-stone-200">
                        Seçili filtreye uygun günlük çalışma kaydı bulunamadı.
                      </div>
                    ) : (
                      <>
                        {/* Mobile Card List */}
                        <div className="md:hidden space-y-2.5">
                          {visibleDailyLogs.map((log) => (
                            <div key={log.id} className="p-3.5 bg-stone-50 rounded-xl border border-stone-200 space-y-2">
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="text-xs font-bold text-[#C5A059] truncate">
                                    {log.studentFullName || log.studentUsername}
                                  </div>
                                  <div className="text-sm font-bold text-slate-900">
                                    {log.subject} <span className="font-normal text-slate-600">— {log.topic}</span>
                                  </div>
                                </div>
                                <span className="text-[11px] font-bold text-slate-600 bg-white border border-stone-200 px-2 py-0.5 rounded shrink-0">
                                  {log.date}
                                </span>
                              </div>
                              <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1 border-t border-stone-200/80">
                                <div className="flex items-center gap-3">
                                  <span className="font-extrabold text-slate-900">{log.solvedQuestions} Soru</span>
                                  <span className="font-mono">
                                    <span className="text-emerald-600 font-bold">{log.correctCount ?? '-'}D</span> / <span className="text-rose-600 font-bold">{log.wrongCount ?? '-'}Y</span>
                                  </span>
                                  <span className="text-slate-700 font-medium">{log.studyDurationMinutes} dk</span>
                                </div>
                                <button
                                  onClick={() => handleDeleteDailyLogClick(log.id)}
                                  className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded transition-colors cursor-pointer"
                                  title="Kaydı Sil"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                              {log.notes && (
                                <p className="text-[11px] text-slate-600 bg-white p-2 rounded border border-stone-200">
                                  {log.notes}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>

                        {/* Desktop / Tablet Table */}
                        <div className="hidden md:block overflow-x-auto">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-stone-100 text-slate-700 uppercase font-bold border-b border-stone-200">
                              <tr>
                                <th className="p-3">Tarih</th>
                                <th className="p-3">Öğrenci</th>
                                <th className="p-3">Ders</th>
                                <th className="p-3">Konu</th>
                                <th className="p-3">Soru Sayısı</th>
                                <th className="p-3">Doğru / Yanlış</th>
                                <th className="p-3">Süre</th>
                                <th className="p-3">Notlar</th>
                                <th className="p-3 text-right">İşlem</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-200">
                              {visibleDailyLogs.map((log) => (
                                <tr key={log.id} className="hover:bg-stone-50">
                                  <td className="p-3 font-bold text-slate-900 whitespace-nowrap">{log.date}</td>
                                  <td className="p-3 font-bold text-[#C5A059] whitespace-nowrap">{log.studentFullName || log.studentUsername}</td>
                                  <td className="p-3 font-bold text-slate-800">{log.subject}</td>
                                  <td className="p-3 text-slate-700">{log.topic}</td>
                                  <td className="p-3 font-extrabold text-slate-900 whitespace-nowrap">{log.solvedQuestions} Soru</td>
                                  <td className="p-3 font-mono whitespace-nowrap">
                                    <span className="text-emerald-600 font-bold">{log.correctCount ?? '-'}D</span> / <span className="text-rose-600 font-bold">{log.wrongCount ?? '-'}Y</span>
                                  </td>
                                  <td className="p-3 text-slate-700 whitespace-nowrap">{log.studyDurationMinutes} dk</td>
                                  <td className="p-3 text-slate-500 max-w-xs truncate">{log.notes || '-'}</td>
                                  <td className="p-3 text-right">
                                    <button
                                      onClick={() => handleDeleteDailyLogClick(log.id)}
                                      className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded transition-colors cursor-pointer"
                                      title="Kaydı Sil"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        {hasMore && (
                          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                            <button
                              onClick={() => setDailyLogsVisibleCount(prev => prev + 50)}
                              className="px-4 py-2 bg-stone-100 hover:bg-stone-200 border border-stone-300 text-slate-800 text-xs font-bold rounded-lg transition-colors cursor-pointer"
                            >
                              50 Kayıt Daha Göster ({filteredDailyLogs.length - visibleDailyLogs.length} kayıt kaldı)
                            </button>
                            <button
                              onClick={() => setDailyLogsVisibleCount(filteredDailyLogs.length)}
                              className="px-4 py-2 bg-white hover:bg-stone-50 border border-stone-300 text-slate-600 text-xs font-bold rounded-lg transition-colors cursor-pointer"
                            >
                              Tümünü Göster
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                );
              })()}

              {/* COACH TAB 4: DENEME SINAVI RAPORLARI */}
              {coachActiveTab === 'deneme_rapor' && (
                <div className="bg-white p-6 rounded-2xl shadow-md border border-stone-200 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h4 className="font-serif font-bold text-lg text-slate-900">
                      Öğrencilerin Deneme Sınavı Performans Raporları
                    </h4>

                    <div className="flex items-center gap-2">
                      <Filter className="w-4 h-4 text-slate-400" />
                      <select
                        value={selectedStudentFilter}
                        onChange={(e) => setSelectedStudentFilter(e.target.value)}
                        className="p-2 bg-stone-50 border border-stone-300 rounded text-xs font-bold text-slate-800"
                      >
                        <option value="all">Tüm Öğrenciler</option>
                        {studentsList.map((st) => (
                          <option key={st.username} value={st.username}>
                            {st.fullName} ({st.username})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-stone-100 text-slate-700 uppercase font-bold border-b border-stone-200">
                        <tr>
                          <th className="p-3">Tarih</th>
                          <th className="p-3">Öğrenci</th>
                          <th className="p-3">Deneme Sınavı</th>
                          <th className="p-3">Ders Net Detayları</th>
                          <th className="p-3">Toplam Net</th>
                          <th className="p-3">Puan</th>
                          <th className="p-3 text-right">İşlem</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-200">
                        {mockLogs
                          .filter(m => selectedStudentFilter === 'all' || m.studentUsername.toLowerCase() === selectedStudentFilter.toLowerCase())
                          .map((m) => (
                            <tr key={m.id} className="hover:bg-stone-50">
                              <td className="p-3 font-bold text-slate-900">{m.date}</td>
                              <td className="p-3 font-bold text-[#C5A059]">{m.studentFullName || m.studentUsername}</td>
                              <td className="p-3 font-bold text-slate-800">{m.examName}</td>
                              <td className="p-3">
                                <div className="flex flex-wrap gap-1">
                                  {Object.entries(m.subjectNets || {}).map(([sub, net]) => (
                                    <span key={sub} className="bg-stone-100 border border-stone-300 text-slate-800 text-[10px] px-1.5 py-0.5 rounded">
                                      {sub}: <strong>{net}</strong>
                                    </span>
                                  ))}
                                </div>
                              </td>
                              <td className="p-3 font-black text-emerald-700 text-sm">{m.totalNet} Net</td>
                              <td className="p-3 font-extrabold text-slate-900">{m.score} Puan</td>
                              <td className="p-3 text-right">
                                <button
                                  onClick={() => handleDeleteMockLogClick(m.id)}
                                  className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded transition-colors cursor-pointer"
                                  title="Kaydı Sil"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

            </div>
          )}

        </div>

      </div>

      {/* PDF REPORT MODAL */}
      {isPdfModalOpen && selectedStudentForPdf && (
        <StudentReportPdfModal
          student={selectedStudentForPdf}
          parent={parentsList.find(p => normalizeUsername(p.linkedStudentUsername) === normalizeUsername(selectedStudentForPdf.username)) || null}
          dailyLogs={dailyLogs.filter(d => normalizeUsername(d.studentUsername) === normalizeUsername(selectedStudentForPdf.username))}
          mockLogs={mockLogs.filter(m => normalizeUsername(m.studentUsername) === normalizeUsername(selectedStudentForPdf.username))}
          bookLogs={bookLogs.filter(b => normalizeUsername(b.studentUsername) === normalizeUsername(selectedStudentForPdf.username))}
          isOpen={isPdfModalOpen}
          onClose={() => {
            setIsPdfModalOpen(false);
            setSelectedStudentForPdf(null);
          }}
        />
      )}

      {/* UPLOAD SCHEDULE PDF MODAL */}
      {isUploadSchedulePdfModalOpen && selectedStudentForSchedulePdf && (
        <UploadStudentSchedulePdfModal
          student={selectedStudentForSchedulePdf}
          isOpen={isUploadSchedulePdfModalOpen}
          onClose={() => {
            setIsUploadSchedulePdfModalOpen(false);
            setSelectedStudentForSchedulePdf(null);
          }}
          onScheduleUpdated={async (updatedRecord) => {
            if (currentStudent && currentStudent.username.toLowerCase() === selectedStudentForSchedulePdf.username.toLowerCase()) {
              setStudentSchedule(updatedRecord);
            }
          }}
        />
      )}
    </div>
  );
}
