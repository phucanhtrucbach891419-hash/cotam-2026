import React, { useState, useEffect, useRef } from 'react';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, signInAnonymously } from 'firebase/auth';
import {
  getFirestore,
  collection,
  addDoc,
  onSnapshot,
  serverTimestamp,
  doc,
  deleteDoc,
  setDoc,
  getDocs,
} from 'firebase/firestore';
import {
  Trophy,
  ArrowRight,
  RefreshCcw,
  LogOut,
  CheckCircle2,
  XCircle,
  Clock,
  Star,
  Play,
  Settings,
  X,
  MousePointer2,
  Sparkles,
  Users,
} from 'lucide-react';

// --- 1. FIREBASE SETUP ---
const firebaseConfig = {
  apiKey: 'AIzaSyCTsk7WdhLH0Dtyu7lHtHrirHneIyE-Pjw',
  authDomain: 'dondep-34d77.firebaseapp.com',
  projectId: 'dondep-34d77',
  storageBucket: 'dondep-34d77.firebasestorage.app',
  messagingSenderId: '2643044467',
  appId: '1:2643044467:web:e3f45925a6c31804df2206',
  measurementId: 'G-08VR3Z9076',
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'don-nha-co-tam-app';

// --- 2. GAME DATA ---
const ALL_ITEMS = [
  // Đồ dọn dẹp (Làm đúng)
  {
    id: 'choi',
    name: 'Cái chổi',
    emoji: '🧹',
    imgUrl: 'https://img.icons8.com/color/144/broom.png',
    isCleaning: true,
  },
  {
    id: 'xo',
    name: 'Xô nước',
    emoji: '🪣',
    imgUrl: 'https://img.icons8.com/color/144/bucket.png',
    isCleaning: true,
  },
  {
    id: 'gangtay',
    name: 'Găng tay',
    emoji: '🧤',
    imgUrl: 'https://img.icons8.com/color/144/mitten.png',
    isCleaning: true,
  },
  {
    id: 'nuoclau',
    name: 'Nước lau sàn',
    emoji: '🧴',
    imgUrl: 'https://img.icons8.com/color/144/spray.png',
    isCleaning: true,
  },
  {
    id: 'mayhutbui',
    name: 'Máy hút bụi',
    emoji: '🌪️',
    imgUrl: 'https://img.icons8.com/color/144/vacuum-cleaner.png',
    isCleaning: true,
  },
  {
    id: 'khanlau',
    name: 'Khăn lau',
    emoji: '🧽',
    imgUrl: 'https://img.icons8.com/color/144/sponge.png',
    isCleaning: true,
  },
  {
    id: 'tapde',
    name: 'Tạp dề',
    emoji: '🎽',
    imgUrl: 'https://img.icons8.com/color/144/apron.png',
    isCleaning: true,
  },
  {
    id: 'caylaunha',
    name: 'Cây lau nhà',
    emoji: '🪠',
    imgUrl: 'https://img.icons8.com/color/144/mop.png',
    isCleaning: true,
  },
  {
    id: 'sotrac',
    name: 'Thùng rác',
    emoji: '🗑️',
    imgUrl: 'https://img.icons8.com/color/144/trash.png',
    isCleaning: true,
  },
  {
    id: 'choilongga',
    name: 'Chổi lông gà',
    emoji: '🧹',
    imgUrl: 'https://img.icons8.com/color/144/duster.png',
    isCleaning: true,
  },

  // Đồ gây nhiễu (Làm sai)
  {
    id: 'oto',
    name: 'Ô tô đồ chơi',
    emoji: '🚗',
    imgUrl: 'https://img.icons8.com/color/144/car.png',
    isCleaning: false,
  },
  {
    id: 'gaubong',
    name: 'Gấu bông',
    emoji: '🧸',
    imgUrl: 'https://img.icons8.com/color/144/teddy-bear.png',
    isCleaning: false,
  },
  {
    id: 'kẹo',
    name: 'Kẹo ngọt',
    emoji: '🍬',
    imgUrl: 'https://img.icons8.com/color/144/candy.png',
    isCleaning: false,
  },
  {
    id: 'bong',
    name: 'Quả bóng',
    emoji: '⚽',
    imgUrl: 'https://img.icons8.com/color/144/soccer-ball.png',
    isCleaning: false,
  },
  {
    id: 'sach',
    name: 'Quyển truyện',
    emoji: '📚',
    imgUrl: 'https://img.icons8.com/color/144/book.png',
    isCleaning: false,
  },
  {
    id: 'maybay',
    name: 'Máy bay giấy',
    emoji: '✈️',
    imgUrl: 'https://img.icons8.com/color/144/paper-plane.png',
    isCleaning: false,
  },
  {
    id: 'rubik',
    name: 'Khối Rubik',
    emoji: '🎲',
    imgUrl: 'https://img.icons8.com/color/144/rubiks-cube.png',
    isCleaning: false,
  },
  {
    id: 'bupbe',
    name: 'Búp bê',
    emoji: '🪆',
    imgUrl: 'https://img.icons8.com/color/144/doll.png',
    isCleaning: false,
  },
  {
    id: 'butchi',
    name: 'Bút chì màu',
    emoji: '✏️',
    imgUrl: 'https://img.icons8.com/color/144/pencil.png',
    isCleaning: false,
  },
  {
    id: 'bimbim',
    name: 'Gói bim bim',
    emoji: '🍟',
    imgUrl: 'https://img.icons8.com/color/144/potato-chips.png',
    isCleaning: false,
  },
  {
    id: 'dienthoai',
    name: 'Điện thoại',
    emoji: '📱',
    imgUrl: 'https://img.icons8.com/color/144/smartphone.png',
    isCleaning: false,
  },
  {
    id: 'giay',
    name: 'Đôi giày',
    emoji: '👟',
    imgUrl: 'https://img.icons8.com/color/144/sneakers.png',
    isCleaning: false,
  },
  {
    id: 'robot',
    name: 'Robot',
    emoji: '🤖',
    imgUrl: 'https://img.icons8.com/color/144/bot.png',
    isCleaning: false,
  },
  {
    id: 'trong',
    name: 'Cái trống',
    emoji: '🥁',
    imgUrl: 'https://img.icons8.com/color/144/drum.png',
    isCleaning: false,
  },
];

const ANH_HANG_1 = 'https://img.icons8.com/3d-fluency/256/student-female.png';
const ANH_HANG_2 = 'https://img.icons8.com/3d-fluency/256/student-male.png';
const ANH_HANG_3 = 'https://img.icons8.com/3d-fluency/256/boy-front-color.png';

// --- 3. REUSABLE UI COMPONENTS ---
const WaygroundBg = ({ children, hideNav = false, onLogout }) => (
  <div className="min-h-screen bg-[#FBF7FF] font-nunito text-[#4A3B52] flex flex-col relative overflow-hidden">
    <svg
      className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-80"
      preserveAspectRatio="none"
    >
      <path
        d="M-100 300 C 150 100, 300 600, 600 200 S 1000 800, 1500 300"
        fill="transparent"
        stroke="#EEDDF7"
        strokeWidth="3"
      />
      <path
        d="M-50 800 C 200 850, 400 300, 800 500 S 1200 100, 1800 600"
        fill="transparent"
        stroke="#F5E8FA"
        strokeWidth="2"
      />
      <circle cx="85%" cy="15%" r="350" fill="#F4E8FB" opacity="0.6" />
      <circle cx="10%" cy="85%" r="300" fill="#FFF0F8" opacity="0.7" />
    </svg>

    {!hideNav && (
      <header className="flex items-center justify-between px-6 py-4 relative z-10 border-b border-[#EEDDF7]/50 bg-white/50 backdrop-blur-md">
        <div className="flex items-center gap-8">
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <Sparkles
                size={24}
                className="text-[#A26DCE]"
                fill="currentColor"
              />
              <span className="text-[#A26DCE] font-dancing font-bold text-3xl tracking-wide">
                CôTấm.App
              </span>
            </div>
            <span className="text-[10px] text-[#A688B5] ml-8 tracking-widest uppercase font-bold">
              Hoạt động lớp học 1A4
            </span>
          </div>
        </div>

        <div className="flex items-center gap-6">
          {onLogout && (
            <button
              onClick={onLogout}
              className="flex items-center gap-2 text-sm font-bold text-[#866398] bg-white/80 px-4 py-2 rounded-full hover:bg-[#F4E8FB] transition-colors border border-[#EEDDF7] shadow-sm"
            >
              <LogOut size={16} /> Thoát
            </button>
          )}
        </div>
      </header>
    )}

    <div className="relative z-10 flex-1 flex flex-col h-full">{children}</div>
  </div>
);

export default function App() {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [studentName, setStudentName] = useState('');

  // Game & Room States
  const [gameState, setGameState] = useState('start'); // start -> waitingRoom -> playing -> end
  const [globalRoomStatus, setGlobalRoomStatus] = useState('waiting'); // waiting, playing, finished
  const [players, setPlayers] = useState([]);

  const [gameItems, setGameItems] = useState([]);
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  const [dragState, setDragState] = useState({
    isDragging: false,
    index: null,
    x: 0,
    y: 0,
  });
  const [basketFlash, setBasketFlash] = useState(null);
  const [imgErrors, setImgErrors] = useState({});
  const [basketError, setBasketError] = useState(false);

  const [classResults, setClassResults] = useState([]);
  const hasSubmittedRef = useRef(false);
  const [authError, setAuthError] = useState('');

  // --- AUDIO SETUP ---
  const sfxCorrect = useRef(null);
  const sfxWrong = useRef(null);
  const sfxFanfare = useRef(null);
  const sfxCheer = useRef(null);

  useEffect(() => {
    sfxCorrect.current = new Audio(
      'https://assets.mixkit.co/active_storage/sfx/2013/2013-preview.mp3'
    );
    sfxWrong.current = new Audio(
      'https://assets.mixkit.co/active_storage/sfx/2955/2955-preview.mp3'
    );
    sfxFanfare.current = new Audio(
      'https://assets.mixkit.co/active_storage/sfx/2019/2019-preview.mp3'
    );
    sfxCheer.current = new Audio(
      'https://assets.mixkit.co/active_storage/sfx/195/195-preview.mp3'
    );
  }, []);

  const playSound = (audioRef) => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current
        .play()
        .catch((e) => console.log('Trình duyệt chặn âm thanh:', e));
    }
  };

  const handleLogout = () => {
    if (sfxFanfare.current) {
      sfxFanfare.current.pause();
      sfxFanfare.current.currentTime = 0;
    }
    if (sfxCheer.current) {
      sfxCheer.current.pause();
      sfxCheer.current.currentTime = 0;
    }
    setRole(null);
    setGameState('start');
    setStudentName('');
  };

  useEffect(() => {
    if (!document.getElementById('tailwind-cdn')) {
      const script = document.createElement('script');
      script.id = 'tailwind-cdn';
      script.src = 'https://cdn.tailwindcss.com';
      document.head.appendChild(script);
    }
  }, []);

  // Firebase Auth
  useEffect(() => {
    const initAuth = async () => {
      try {
        await signInAnonymously(auth);
      } catch (error) {
        console.error('Lỗi đăng nhập ẩn danh Firebase:', error);
        if (
          error.code === 'auth/configuration-not-found' ||
          error.code === 'auth/admin-restricted-operation'
        ) {
          setAuthError(
            'Bạn cần phải bật chế độ Đăng nhập Ẩn danh (Anonymous) cho dự án này. Hãy vào Firebase Console -> Authentication -> Sign-in method để bật nhé!'
          );
        } else {
          setAuthError('Đã xảy ra lỗi kết nối Firebase: ' + error.message);
        }
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  // --- LẮNG NGHE TRẠNG THÁI PHÒNG (ĐỒNG BỘ GIÁO VIÊN & HỌC SINH) ---
  useEffect(() => {
    if (!db) return;
    const stateRef = doc(
      db,
      'artifacts',
      appId,
      'public',
      'data',
      'roomState',
      'main'
    );
    const unsub = onSnapshot(
      stateRef,
      (docSnap) => {
        if (docSnap.exists()) {
          setGlobalRoomStatus(docSnap.data().status);
        } else {
          setGlobalRoomStatus('waiting');
        }
      },
      (error) => {
        console.error('Lỗi lấy trạng thái phòng:', error);
        if (error.code === 'permission-denied') {
          setAuthError(
            'Quyền truy cập bị từ chối. Hãy kiểm tra lại Test Mode trong Firestore Rules.'
          );
        }
      }
    );
    return () => unsub();
  }, [db]);

  // --- LẮNG NGHE DANH SÁCH HỌC SINH VÀO PHÒNG CHỜ ---
  useEffect(() => {
    if (!db || role !== 'teacher') return;
    const playersRef = collection(
      db,
      'artifacts',
      appId,
      'public',
      'data',
      'players'
    );
    const unsub = onSnapshot(
      playersRef,
      (snap) => {
        setPlayers(snap.docs.map((d) => d.data()));
      },
      (error) => {
        console.error('Lỗi lấy danh sách học sinh:', error);
      }
    );
    return () => unsub();
  }, [db, role]);

  // --- LẮNG NGHE BẢNG ĐIỂM ---
  useEffect(() => {
    if (!user || role !== 'teacher' || !db) return;

    try {
      const scoresRef = collection(
        db,
        'artifacts',
        appId,
        'public',
        'data',
        'scores'
      );
      const unsubscribe = onSnapshot(
        scoresRef,
        (snapshot) => {
          const results = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }));
          results.sort((a, b) => {
            if (b.score !== a.score) return b.score - a.score;
            if (a.timeElapsed !== b.timeElapsed)
              return a.timeElapsed - b.timeElapsed;
            return a.mistakes - b.mistakes;
          });
          setClassResults(results);
        },
        (error) => {
          console.error('Lỗi lấy bảng điểm:', error);
        }
      );
      return () => unsubscribe();
    } catch (error) {
      console.error('Lỗi khi tạo listener cho Firestore:', error);
    }
  }, [user, role]);

  // --- HIỆU ỨNG ĐỒNG BỘ: TỰ ĐỘNG CHUYỂN MÀN HÌNH CHO HỌC SINH ---
  useEffect(() => {
    // Nếu HS đang ở phòng chờ và GV bấm Bắt đầu -> Tự động vào game
    if (
      role === 'student' &&
      gameState === 'waitingRoom' &&
      globalRoomStatus === 'playing'
    ) {
      startGame();
    }
    // Nếu HS đang chơi mà GV bấm Kết thúc -> Tự động ép nộp bài
    if (
      role === 'student' &&
      gameState === 'playing' &&
      globalRoomStatus === 'finished'
    ) {
      setGameState('end');
    }
  }, [globalRoomStatus, gameState, role]);

  // --- CÁC HÀM ĐIỀU KHIỂN CỦA GIÁO VIÊN ---
  const startGlobalGame = async () => {
    if (!db) return;
    try {
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'roomState', 'main'),
        { status: 'playing' }
      );
    } catch (e) {
      console.error('Lỗi cập nhật trạng thái phòng:', e);
    }
  };

  const endGlobalGame = async () => {
    if (!db) return;
    try {
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'roomState', 'main'),
        { status: 'finished' }
      );
      playSound(sfxFanfare);
      setTimeout(() => playSound(sfxCheer), 500);
    } catch (e) {
      console.error('Lỗi kết thúc game:', e);
    }
  };

  const resetRoom = async () => {
    if (!db) return;
    setIsResetting(true);
    try {
      // Đặt lại phòng về trạng thái chờ
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'roomState', 'main'),
        { status: 'waiting' }
      );

      // Xóa toàn bộ điểm
      const scoresSnap = await getDocs(
        collection(db, 'artifacts', appId, 'public', 'data', 'scores')
      );
      const deleteScorePromises = scoresSnap.docs.map((d) => deleteDoc(d.ref));

      // Xóa toàn bộ học sinh khỏi phòng chờ
      const playersSnap = await getDocs(
        collection(db, 'artifacts', appId, 'public', 'data', 'players')
      );
      const deletePlayerPromises = playersSnap.docs.map((d) =>
        deleteDoc(d.ref)
      );

      await Promise.all([...deleteScorePromises, ...deletePlayerPromises]);
    } catch (e) {
      console.error('Lỗi khi reset phòng:', e);
    }
    setIsResetting(false);
  };

  const handleDeleteScore = async (scoreId) => {
    if (!db) return;
    try {
      await deleteDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'scores', scoreId)
      );
    } catch (error) {
      console.error('Lỗi khi xóa kết quả:', error);
    }
  };

  // --- HÀM CỦA HỌC SINH KHI ĐĂNG NHẬP ---
  const handleJoinRoom = async () => {
    if (!studentName.trim() || !user || !db) return;
    try {
      // Báo cáo tên lên phòng chờ
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'players', user.uid),
        {
          name: studentName,
          joinedAt: serverTimestamp(),
        }
      );
      setGameState('waitingRoom');
    } catch (error) {
      console.error('Lỗi khi vào phòng:', error);
      if (error.code === 'permission-denied') {
        setAuthError('Lỗi quyền truy cập Firebase. Bạn cần mở Test Mode.');
      }
    }
  };

  // --- GAME LOGIC ---
  useEffect(() => {
    let timer;
    if (gameState === 'playing' && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    } else if (gameState === 'playing' && timeLeft === 0) {
      setGameState('end');
    }
    return () => clearInterval(timer);
  }, [gameState, timeLeft]);

  // Tự động nộp bài khi kết thúc
  useEffect(() => {
    const submitScore = async () => {
      if (
        gameState === 'end' &&
        role === 'student' &&
        user &&
        !hasSubmittedRef.current &&
        db
      ) {
        hasSubmittedRef.current = true;
        setIsSubmitting(true);
        const timeElapsed = 30 - timeLeft;

        try {
          await addDoc(
            collection(db, 'artifacts', appId, 'public', 'data', 'scores'),
            {
              studentName: studentName || 'Học sinh ẩn danh',
              score: score,
              mistakes: mistakes,
              timeElapsed: timeElapsed,
              timestamp: serverTimestamp(),
              userId: user.uid,
            }
          );
        } catch (error) {
          console.error('Lỗi khi lưu điểm:', error);
        } finally {
          setIsSubmitting(false);
        }
      }
    };
    submitScore();
  }, [gameState, role, user, score, mistakes, studentName, timeLeft, db]);

  const startGame = () => {
    // Lấy 6 đồ vật đúng và 9 đồ vật gây nhiễu (Tổng cộng 15 đồ vật trên màn hình)
    const cleaningItems = ALL_ITEMS.filter((i) => i.isCleaning)
      .sort(() => 0.5 - Math.random())
      .slice(0, 6);
    const distractorItems = ALL_ITEMS.filter((i) => !i.isCleaning)
      .sort(() => 0.5 - Math.random())
      .slice(0, 9);
    const combined = [...cleaningItems, ...distractorItems]
      .sort(() => 0.5 - Math.random())
      .map((item) => ({ ...item, status: 'idle' }));

    setGameItems(combined);
    setScore(0);
    setMistakes(0);
    setTimeLeft(30);
    hasSubmittedRef.current = false;
    setGameState('playing');
  };

  const handlePointerDown = (e, index) => {
    if (gameItems[index].status !== 'idle' || timeLeft === 0) return;
    setDragState({ isDragging: true, index, x: e.clientX, y: e.clientY });
  };

  const handlePointerMove = (e) => {
    if (!dragState.isDragging) return;
    setDragState((prev) => ({ ...prev, x: e.clientX, y: e.clientY }));
  };

  const handlePointerUp = (e) => {
    if (!dragState.isDragging) return;

    const overlay = document.getElementById('drag-overlay');
    if (overlay) overlay.style.visibility = 'hidden';
    const dropTarget = document.elementFromPoint(e.clientX, e.clientY);
    if (overlay) overlay.style.visibility = 'visible';

    const isBasket = dropTarget && dropTarget.closest('.drop-zone-basket');

    if (isBasket) {
      const item = gameItems[dragState.index];
      if (item.isCleaning) {
        playSound(sfxCorrect);
        const newItems = [...gameItems];
        newItems[dragState.index].status = 'correct';
        setGameItems(newItems);
        setScore((prev) => prev + 10);
        setBasketFlash('correct');
        setTimeout(() => setBasketFlash(null), 600);
      } else {
        playSound(sfxWrong);
        const newItems = [...gameItems];
        newItems[dragState.index].status = 'wrong';
        setGameItems(newItems);
        setMistakes((prev) => prev + 1);
        setScore((prev) => Math.max(0, prev - 5));
        setBasketFlash('wrong');
        setTimeout(() => {
          setBasketFlash(null);
          setGameItems((current) => {
            const resetItems = [...current];
            if (resetItems[dragState.index])
              resetItems[dragState.index].status = 'idle';
            return resetItems;
          });
        }, 800);
      }
    }
    setDragState({ isDragging: false, index: null, x: 0, y: 0 });
  };

  // --- RENDERERS ---
  if (authError) {
    return (
      <div className="min-h-screen bg-[#FBF7FF] text-[#4A3B52] flex flex-col items-center justify-center p-6 text-center font-nunito">
        <div className="bg-white p-8 rounded-3xl border border-[#EEDDF7] max-w-2xl shadow-[0_15px_40px_rgba(162,109,206,0.1)]">
          <h1 className="text-3xl font-dancing font-bold mb-4 text-[#A26DCE]">
            ⚠️ Lỗi Cấu Hình Firebase
          </h1>
          <p className="text-lg mb-6 leading-relaxed font-bold text-[#6D5477]">
            {authError}
          </p>
          <div className="bg-[#FCF9FF] p-6 rounded-2xl text-left border border-[#EEDDF7]">
            <h3 className="font-bold text-[#A26DCE] mb-2 uppercase text-sm">
              Hướng dẫn sửa lỗi trên StackBlitz:
            </h3>
            <ol className="list-decimal pl-5 space-y-2 text-sm text-[#866398] font-semibold">
              <li>Mở Firebase Console dự án của bạn.</li>
              <li>
                Vào mục <strong>Authentication</strong>, chọn tab{' '}
                <strong>Sign-in method</strong>.
              </li>
              <li>
                Thêm nhà cung cấp mới và chọn <strong>Anonymous</strong> (Ẩn
                danh), bật Enable và Lưu lại.
              </li>
              <li>
                Vào mục <strong>Firestore Database</strong>, chọn tab{' '}
                <strong>Rules</strong>.
              </li>
              <li>
                Đổi <code>allow read, write: if false;</code> thành{' '}
                <code>allow read, write: if true;</code>.
              </li>
            </ol>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="mt-8 bg-gradient-to-r from-[#A26DCE] to-[#874BB5] text-white px-8 py-3 rounded-full font-bold hover:from-[#925BBF] hover:to-[#763EA3] transition-all shadow-md hover:shadow-lg"
          >
            Tải lại trang sau khi đã sửa
          </button>
        </div>
      </div>
    );
  }

  const renderRoleSelection = () => (
    <WaygroundBg>
      <main className="flex-1 flex flex-col items-center justify-center text-center p-6 px-4 md:px-8 mt-[-5vh] relative">
        <h1 className="text-[5rem] md:text-[7rem] mb-4 text-[#8C5BB5] leading-none font-dancing drop-shadow-sm">
          Dọn Nhà <br className="md:hidden" />
          <span className="text-[#A26DCE]">Cùng Tấm</span>
        </h1>
        <p className="text-lg md:text-xl text-[#866398] max-w-2xl mb-12 font-bold tracking-wide">
          Thời gian có hạn! Hãy nhanh tay phân loại đồ dùng vệ sinh nhà cửa giúp
          cô Tấm dọn dẹp thật nhanh nhé.
        </p>

        <div className="flex flex-col items-center gap-5 w-full">
          <button
            onClick={() => setRole('student')}
            className="bg-gradient-to-r from-[#A26DCE] to-[#874BB5] text-white px-12 py-5 rounded-full flex flex-col items-center justify-center transition-all hover:-translate-y-1 hover:shadow-[0_15px_30px_rgba(162,109,206,0.3)] shadow-[0_8px_20px_rgba(162,109,206,0.2)] w-full max-w-sm border-none"
          >
            <span className="text-2xl font-black uppercase tracking-wider">
              Vào chơi ngay
            </span>
          </button>
        </div>

        <button
          onClick={() => setRole('teacher')}
          className="absolute bottom-6 right-6 md:bottom-10 md:right-10 bg-white/80 hover:bg-[#F4E8FB] text-[#8C5BB5] px-5 py-2.5 rounded-full flex items-center justify-center gap-2 transition-all border border-[#EEDDF7] shadow-sm backdrop-blur-md"
        >
          <Settings size={18} />
          <span className="text-sm font-bold uppercase tracking-wider">
            Giáo Viên
          </span>
        </button>
      </main>
    </WaygroundBg>
  );

  const renderStudentLogin = () => (
    <WaygroundBg onLogout={handleLogout}>
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="bg-white/90 backdrop-blur-xl p-8 md:p-10 rounded-[2.5rem] shadow-[0_20px_50px_rgba(162,109,206,0.15)] border border-[#EEDDF7] max-w-md w-full text-center text-[#4A3B52] transform transition-all">
          <div className="bg-gradient-to-br from-[#F4E8FB] to-[#EEDDF7] w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner border border-white">
            <Play
              size={36}
              className="text-[#A26DCE] ml-2"
              fill="currentColor"
            />
          </div>
          <h2 className="text-4xl font-dancing text-[#8C5BB5] font-bold mb-2">
            Sẵn sàng chưa?
          </h2>
          <p className="text-[#866398] font-bold mb-8">
            Nhập tên của em để vào phòng chờ nhé!
          </p>

          <input
            type="text"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="Tên của em là..."
            className="w-full p-4 rounded-2xl border-2 border-[#EEDDF7] bg-[#FCF9FF] text-center text-xl font-black mb-6 focus:border-[#A26DCE] focus:ring-4 focus:ring-[#A26DCE]/20 focus:outline-none transition-all font-nunito text-[#4A3B52] placeholder-[#C3A9D1]"
            autoFocus
          />
          <button
            onClick={handleJoinRoom}
            disabled={!studentName.trim()}
            className="w-full py-4 bg-gradient-to-r from-[#A26DCE] to-[#874BB5] text-white rounded-2xl font-black text-xl transition-all hover:shadow-[0_10px_25px_rgba(162,109,206,0.3)] disabled:opacity-50 disabled:shadow-none flex items-center justify-center gap-2 uppercase tracking-wide border-none"
          >
            Vào Phòng <ArrowRight size={24} />
          </button>
        </div>
      </div>
    </WaygroundBg>
  );

  const renderWaitingRoom = () => (
    <WaygroundBg onLogout={handleLogout}>
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="bg-white/90 backdrop-blur-xl p-10 rounded-[3rem] shadow-[0_20px_50px_rgba(162,109,206,0.15)] border border-[#EEDDF7] max-w-md w-full text-center">
          <div className="animate-bounce bg-gradient-to-br from-[#F4E8FB] to-[#EEDDF7] w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner border border-white">
            <Sparkles
              size={40}
              className="text-[#A26DCE]"
              fill="currentColor"
            />
          </div>
          <h2 className="text-4xl font-dancing text-[#8C5BB5] font-bold mb-4">
            Chào {studentName}!
          </h2>
          <p className="text-[#866398] font-bold text-lg leading-relaxed">
            Em đã vào phòng thành công.
            <br />
            Hãy ngồi ngoan và đợi cô giáo phát lệnh bắt đầu nhé!
          </p>
          <div className="mt-10 flex justify-center gap-3">
            <div
              className="w-3 h-3 bg-[#A26DCE] rounded-full animate-bounce"
              style={{ animationDelay: '0s' }}
            ></div>
            <div
              className="w-3 h-3 bg-[#F29BCB] rounded-full animate-bounce"
              style={{ animationDelay: '0.2s' }}
            ></div>
            <div
              className="w-3 h-3 bg-[#A26DCE] rounded-full animate-bounce"
              style={{ animationDelay: '0.4s' }}
            ></div>
          </div>
        </div>
      </div>
    </WaygroundBg>
  );

  const renderGame = () => (
    <WaygroundBg hideNav>
      <div
        className="flex-1 flex flex-col p-2 md:p-4 w-full h-full relative"
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        {/* Game Header */}
        <div className="flex justify-between items-center bg-white/95 backdrop-blur-md p-3 md:p-4 rounded-full mb-4 border border-[#EEDDF7] shadow-sm flex-shrink-0 z-10 mx-auto max-w-5xl w-full">
          <div
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-bold transition-colors shadow-inner ${
              timeLeft <= 10
                ? 'bg-[#FFF0F4] animate-pulse text-[#E65A8D] border border-[#FFD6E4]'
                : 'bg-[#FCF9FF] text-[#A26DCE] border border-[#EEDDF7]'
            }`}
          >
            <Clock size={20} />
            <span className="text-xl font-black w-8 text-center">
              {timeLeft}s
            </span>
          </div>
          <div className="text-center">
            <p className="text-[#866398] font-bold text-xs md:text-sm uppercase tracking-wider flex items-center justify-center gap-1">
              <MousePointer2 size={14} /> Kéo đồ vào giỏ nhé!
            </p>
            <p className="font-dancing font-bold text-2xl md:text-3xl text-[#8C5BB5] tracking-tight hidden md:block">
              Chỉ dọn những đồ lau dọn
            </p>
          </div>
          <div className="flex items-center gap-2 bg-[#FCF9FF] px-5 py-2.5 rounded-full font-bold border border-[#EEDDF7] shadow-inner">
            <Star size={20} className="text-[#F29BCB]" fill="currentColor" />
            <span className="text-xl font-black text-[#A26DCE]">{score}</span>
          </div>
        </div>

        {/* LỚP OVERLAY */}
        {dragState.isDragging && (
          <div
            id="drag-overlay"
            className="fixed pointer-events-none z-50 transform -translate-x-1/2 -translate-y-1/2"
            style={{ left: dragState.x, top: dragState.y }}
          >
            {!imgErrors[gameItems[dragState.index].id] ? (
              <img
                src={gameItems[dragState.index].imgUrl}
                className="w-28 h-28 md:w-36 md:h-36 drop-shadow-[0_20px_25px_rgba(162,109,206,0.35)] scale-110 transition-transform"
                alt="Dragging"
                onError={() =>
                  setImgErrors((prev) => ({
                    ...prev,
                    [gameItems[dragState.index].id]: true,
                  }))
                }
              />
            ) : (
              <div className="w-28 h-28 md:w-36 md:h-36 flex items-center justify-center text-7xl md:text-8xl drop-shadow-[0_20px_25px_rgba(162,109,206,0.35)] scale-110 transition-transform">
                {gameItems[dragState.index].emoji}
              </div>
            )}
          </div>
        )}

        {/* KHU VỰC CÁC MÓN ĐỒ */}
        <div className="flex-1 max-w-5xl mx-auto w-full mt-2">
          <div className="grid grid-cols-3 md:grid-cols-5 gap-3 md:gap-4 content-start">
            {gameItems.map((item, index) => {
              if (item.status === 'correct') {
                return (
                  <div key={index} className="aspect-square opacity-0"></div>
                );
              }

              const isBeingDragged =
                dragState.isDragging && dragState.index === index;

              return (
                <div
                  key={index}
                  onPointerDown={(e) => handlePointerDown(e, index)}
                  className={`
                    relative aspect-square flex flex-col items-center justify-center rounded-[2rem] transition-all duration-300 cursor-grab select-none
                    ${
                      isBeingDragged
                        ? 'opacity-30 scale-95'
                        : 'bg-white hover:-translate-y-1.5 hover:shadow-[0_12px_25px_rgba(162,109,206,0.15)] shadow-[0_4px_10px_rgba(162,109,206,0.05)] border border-[#EEDDF7]'
                    }
                    ${
                      item.status === 'wrong'
                        ? 'bg-[#FFF0F4] border-2 border-[#FFB3C6] animate-shake shadow-inner'
                        : ''
                    }
                  `}
                  style={{ touchAction: 'none' }}
                >
                  <div className="w-1/2 h-1/2 md:w-3/5 md:h-3/5 mb-1 relative flex items-center justify-center pointer-events-none">
                    {!imgErrors[item.id] ? (
                      <img
                        src={item.imgUrl}
                        alt={item.name}
                        className="w-full h-full object-contain drop-shadow-sm pointer-events-none"
                        onError={() =>
                          setImgErrors((prev) => ({ ...prev, [item.id]: true }))
                        }
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl md:text-5xl drop-shadow-sm pointer-events-none">
                        {item.emoji}
                      </div>
                    )}
                  </div>
                  <span
                    className={`font-bold text-[11px] md:text-sm px-1 text-center leading-tight pointer-events-none ${
                      item.status === 'idle'
                        ? 'text-[#6D5477]'
                        : 'text-[#E65A8D]'
                    }`}
                  >
                    {item.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* KHU VỰC GIỎ ĐỒ */}
        <div className="flex-shrink-0 w-full flex flex-col items-center justify-end pb-4 pt-2">
          <div
            className={`drop-zone-basket relative transition-transform duration-300 flex justify-center w-full max-w-[280px] md:max-w-[320px] 
              ${
                basketFlash === 'correct'
                  ? 'scale-110'
                  : basketFlash === 'wrong'
                  ? 'animate-shake'
                  : 'hover:scale-105'
              }`}
          >
            {basketFlash === 'correct' && (
              <div className="absolute inset-0 bg-[#D4A5FF] rounded-full blur-[50px] opacity-70 z-[-1]"></div>
            )}
            {basketFlash === 'wrong' && (
              <div className="absolute inset-0 bg-[#FFB3C6] rounded-full blur-[50px] opacity-70 z-[-1]"></div>
            )}

            {!basketError ? (
              <img
                src="https://img.icons8.com/3d-fluency/256/shopping-basket-2.png"
                alt="Basket"
                className="w-48 h-48 md:w-56 md:h-56 object-contain drop-shadow-[0_20px_30px_rgba(162,109,206,0.25)]"
                draggable="false"
                onError={() => setBasketError(true)}
              />
            ) : (
              <div className="w-48 h-48 md:w-56 md:h-56 flex items-center justify-center text-[8rem] md:text-[10rem] drop-shadow-[0_20px_30px_rgba(162,109,206,0.25)]">
                🛒
              </div>
            )}
            <div className="absolute bottom-4 bg-gradient-to-r from-[#A26DCE] to-[#874BB5] text-white px-6 py-2 rounded-full font-bold text-sm uppercase tracking-widest shadow-lg border-2 border-white/20">
              Giỏ Đồ Của Tấm
            </div>
          </div>
        </div>

        {/* NÚT NỘP BÀI SỚM */}
        <div className="fixed bottom-4 right-4 md:bottom-8 md:right-8 z-20">
          <button
            onClick={() => setGameState('end')}
            className="bg-white text-[#A26DCE] px-6 py-3 rounded-full font-black text-lg md:text-xl shadow-[0_6px_0_#EEDDF7] active:shadow-[0_0_0_#EEDDF7] active:translate-y-1.5 hover:-translate-y-1 transition-all flex items-center gap-2 border border-[#EEDDF7]"
          >
            NỘP BÀI <CheckCircle2 size={24} />
          </button>
        </div>
      </div>
    </WaygroundBg>
  );

  const renderGameEnd = () => {
    // Lọc ra danh sách những món đồ học sinh đã kéo đúng vào giỏ
    const collectedItems = gameItems.filter(
      (item) => item.status === 'correct'
    );

    return (
      <WaygroundBg onLogout={handleLogout}>
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="bg-white/95 backdrop-blur-xl p-8 md:p-12 rounded-[3rem] shadow-[0_20px_50px_rgba(162,109,206,0.15)] border border-[#EEDDF7] max-w-2xl w-full text-center relative mt-10 overflow-hidden flex flex-col max-h-[85vh]">
            <div className="absolute -top-16 left-1/2 transform -translate-x-1/2 shrink-0">
              <div className="w-28 h-28 bg-[#FCF9FF] rounded-full flex items-center justify-center shadow-lg border-[6px] border-white">
                <Trophy
                  size={56}
                  className="text-[#F29BCB]"
                  fill="currentColor"
                />
              </div>
            </div>

            <div className="shrink-0">
              <h2 className="text-4xl md:text-5xl font-dancing font-bold mt-10 mb-2 text-[#8C5BB5]">
                Hoàn Thành!
              </h2>
              <p className="text-[#866398] font-bold text-lg md:text-xl mb-6">
                Bạn{' '}
                <span className="text-[#A26DCE] font-black">{studentName}</span>{' '}
                đã nộp bài.
              </p>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-[#FCF9FF] p-4 rounded-3xl border border-[#EEDDF7] flex flex-col items-center shadow-sm">
                  <span className="text-[#A688B5] text-xs font-black uppercase tracking-wide mb-1">
                    Tổng điểm
                  </span>
                  <span className="text-4xl font-black text-[#A26DCE]">
                    {score}
                  </span>
                </div>
                <div className="bg-white p-4 rounded-3xl border border-[#EEDDF7] flex flex-col items-center shadow-sm">
                  <span className="text-[#A688B5] text-xs font-black uppercase tracking-wide mb-1">
                    Thời gian (s)
                  </span>
                  <span className="text-4xl font-black text-[#8C5BB5]">
                    {30 - timeLeft}
                  </span>
                </div>
              </div>
            </div>

            {/* KHU VỰC HIỂN THỊ ĐỒ VẬT TRONG GIỎ */}
            <div className="flex-1 overflow-y-auto bg-[#FCF9FF] rounded-3xl border border-[#EEDDF7] p-5 shadow-inner mb-6">
              <h3 className="text-[#866398] font-black uppercase tracking-widest text-sm mb-4 border-b border-[#EEDDF7] pb-2">
                Trong giỏ của em có:
              </h3>

              {collectedItems.length > 0 ? (
                <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
                  {collectedItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col items-center bg-white p-3 rounded-2xl shadow-sm border border-[#EEDDF7] hover:-translate-y-1 transition-transform"
                    >
                      {!imgErrors[item.id] ? (
                        <img
                          src={item.imgUrl}
                          alt={item.name}
                          className="w-12 h-12 md:w-16 md:h-16 object-contain drop-shadow-sm mb-2"
                          onError={() =>
                            setImgErrors((prev) => ({
                              ...prev,
                              [item.id]: true,
                            }))
                          }
                        />
                      ) : (
                        <div className="w-12 h-12 md:w-16 md:h-16 flex items-center justify-center text-3xl md:text-4xl mb-2 drop-shadow-sm">
                          {item.emoji}
                        </div>
                      )}
                      <span className="text-[10px] md:text-xs font-bold text-[#6D5477] text-center leading-tight">
                        {item.name}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-6 opacity-60">
                  <span className="text-4xl mb-2">🛒</span>
                  <p className="text-[#A688B5] font-bold text-sm">
                    Giỏ của em trống trơn rùi...
                  </p>
                </div>
              )}
            </div>

            <div className="shrink-0">
              {isSubmitting ? (
                <div className="flex items-center justify-center gap-2 text-[#A26DCE] font-bold py-3 bg-[#FCF9FF] rounded-full border border-[#EEDDF7]">
                  <div className="animate-spin w-5 h-5 border-2 border-[#A26DCE] border-t-transparent rounded-full"></div>
                  Đang gửi bảng điểm...
                </div>
              ) : (
                <div className="bg-gradient-to-r from-[#D4F3D6] to-[#E2F7E3] text-[#3A8A4B] font-black py-3 rounded-full flex items-center justify-center gap-2 border border-[#BDEBBF] uppercase text-sm tracking-wider shadow-sm">
                  <CheckCircle2 size={20} /> Đã nộp thành công
                </div>
              )}
            </div>
          </div>
        </div>
      </WaygroundBg>
    );
  };

  const renderTeacherDashboard = () => (
    <WaygroundBg onLogout={handleLogout}>
      <div className="flex-1 p-4 md:p-8 max-w-5xl mx-auto w-full flex flex-col h-full relative">
        {/* THANH ĐIỀU KHIỂN PHÒNG */}
        <div className="bg-white/80 backdrop-blur-md p-4 rounded-3xl border border-[#EEDDF7] shadow-sm mb-6 flex flex-col md:flex-row justify-between items-center gap-4 relative z-20">
          <div className="flex items-center">
            <span className="text-[#A26DCE] font-bold uppercase tracking-wider text-sm">
              Trạng thái lớp:{' '}
            </span>
            {globalRoomStatus === 'waiting' && (
              <span className="bg-[#EEDDF7] text-[#8C5BB5] px-4 py-1.5 rounded-full text-sm font-black ml-3 border border-[#D5B3E8]">
                Đang đợi học sinh
              </span>
            )}
            {globalRoomStatus === 'playing' && (
              <span className="bg-[#D4F3D6] text-[#3A8A4B] px-4 py-1.5 rounded-full text-sm font-black ml-3 animate-pulse border border-[#BDEBBF]">
                Đang thi đấu...
              </span>
            )}
            {globalRoomStatus === 'finished' && (
              <span className="bg-[#FFF0F4] text-[#D93874] px-4 py-1.5 rounded-full text-sm font-black ml-3 border border-[#FFD6E4]">
                Đã kết thúc
              </span>
            )}
          </div>
          <div>
            {globalRoomStatus === 'finished' && (
              <button
                onClick={resetRoom}
                disabled={isResetting}
                className="flex items-center gap-2 px-6 py-2 bg-white text-[#E65A8D] rounded-full font-bold hover:bg-[#FFF0F4] transition-colors border border-[#FFD6E4] shadow-sm"
              >
                <RefreshCcw
                  size={16}
                  className={isResetting ? 'animate-spin' : ''}
                />
                {isResetting
                  ? 'Đang làm sạch...'
                  : 'Làm mới phòng cho lớp khác'}
              </button>
            )}
          </div>
        </div>

        {/* MÀN HÌNH CHỜ BẮT ĐẦU */}
        {globalRoomStatus === 'waiting' && (
          <div className="flex-1 flex flex-col items-center justify-center bg-white/50 backdrop-blur-md rounded-[3rem] border border-[#EEDDF7] p-8 text-center shadow-sm">
            <div className="bg-[#FCF9FF] p-6 rounded-full border border-[#EEDDF7] mb-6">
              <Users size={64} className="text-[#A26DCE]" />
            </div>
            <h2 className="text-5xl font-dancing font-bold text-[#A26DCE] mb-6">
              Phòng Chờ Lớp Học
            </h2>
            <div className="text-[6rem] font-black text-[#8C5BB5] leading-none mb-2">
              {players.length}
            </div>
            <p className="text-xl text-[#866398] font-black mb-12 uppercase tracking-widest">
              Học sinh đã vào phòng
            </p>
            <button
              onClick={startGlobalGame}
              className="bg-gradient-to-r from-[#A26DCE] to-[#874BB5] text-white px-12 py-6 rounded-full font-black text-2xl shadow-[0_15px_30px_rgba(162,109,206,0.3)] hover:scale-105 transition-transform border-none"
            >
              Phát lệnh BẮT ĐẦU CHƠI
            </button>
          </div>
        )}

        {/* MÀN HÌNH ĐANG THI ĐẤU */}
        {globalRoomStatus === 'playing' && (
          <div className="flex-1 flex flex-col items-center justify-center bg-white/50 backdrop-blur-md rounded-[3rem] border border-[#EEDDF7] p-8 text-center shadow-sm">
            <div className="relative mb-8">
              <div className="absolute inset-0 bg-[#A26DCE] blur-[30px] opacity-30 rounded-full animate-pulse"></div>
              <div className="animate-spin w-20 h-20 border-[6px] border-[#EEDDF7] border-t-[#A26DCE] rounded-full relative z-10"></div>
            </div>
            <h2 className="text-5xl font-dancing font-bold text-[#A26DCE] mb-6">
              Các bé đang dọn dẹp...
            </h2>
            <div className="text-[5rem] font-black text-[#8C5BB5] leading-none mb-2">
              {classResults.length}{' '}
              <span className="text-4xl text-[#C3A9D1]">
                / {Math.max(players.length, classResults.length)}
              </span>
            </div>
            <p className="text-xl text-[#866398] font-black mb-12 uppercase tracking-widest">
              Bé đã nộp bài
            </p>
            <button
              onClick={endGlobalGame}
              className="bg-gradient-to-r from-[#F29BCB] to-[#E65A8D] text-white px-10 py-5 rounded-full font-black text-xl shadow-[0_15px_30px_rgba(242,155,203,0.3)] hover:scale-105 transition-transform border-none"
            >
              KẾT THÚC & VINH DANH NGAY
            </button>
          </div>
        )}

        {/* MÀN HÌNH BỤC VINH DANH (CHỈ HIỆN KHI ĐÃ KẾT THÚC) */}
        {globalRoomStatus === 'finished' && (
          <div className="flex-1 flex flex-col h-full animate-slideUpFade">
            {/* HIỆU ỨNG PHÁO HOA - Tone Tím/Hồng */}
            {classResults.length > 0 && (
              <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
                <div
                  className="firework"
                  style={{
                    '--x': '-30vmin',
                    '--initialY': '50vmin',
                    '--y': '5vmin',
                    animationDelay: '0.1s',
                  }}
                ></div>
                <div
                  className="firework"
                  style={{
                    '--x': '30vmin',
                    '--initialY': '50vmin',
                    '--y': '15vmin',
                    animationDelay: '0.5s',
                  }}
                ></div>
                <div
                  className="firework"
                  style={{
                    '--x': '0vmin',
                    '--initialY': '50vmin',
                    '--y': '0vmin',
                    animationDelay: '1.2s',
                  }}
                ></div>
              </div>
            )}

            {/* BỤC VINH DANH */}
            {classResults.length > 0 && (
              <div className="flex items-end justify-center gap-4 md:gap-8 h-64 md:h-72 mb-12 mt-4 relative z-10">
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-3/4 h-3/4 bg-[#EEDDF7] rounded-full blur-[120px] opacity-60 pointer-events-none"></div>

                {/* HẠNG 2 */}
                <div className="flex flex-col items-center w-1/4 max-w-[150px] animate-podium-2 z-10">
                  {classResults[1] && (
                    <>
                      <div className="relative mb-1 flex justify-center w-full">
                        <img
                          src={ANH_HANG_2}
                          alt="2nd"
                          className="w-24 h-24 object-contain drop-shadow-[0_10px_15px_rgba(162,109,206,0.3)] z-10"
                        />
                        <Trophy
                          size={36}
                          className="text-[#C3A9D1] drop-shadow-md absolute bottom-0 -right-2 z-20 transform -rotate-12"
                          fill="currentColor"
                        />
                      </div>
                      <p className="font-bold text-[#8C5BB5] truncate w-full text-center mb-3 bg-white/80 px-3 py-1 rounded-full backdrop-blur-sm border border-[#EEDDF7]">
                        {classResults[1].studentName}
                      </p>
                      <div className="w-full h-28 bg-gradient-to-t from-[#EEDDF7] to-[#FCF9FF] rounded-t-[2rem] border-t-4 border-[#C3A9D1] shadow-[0_0_20px_rgba(195,169,209,0.4)] relative overflow-hidden flex justify-center">
                        <div className="absolute inset-0 bg-white opacity-40 animate-pulse"></div>
                        <span className="mt-4 text-4xl font-black text-[#A688B5]/40">
                          2
                        </span>
                      </div>
                    </>
                  )}
                </div>

                {/* HẠNG 1 */}
                <div className="flex flex-col items-center w-1/4 max-w-[180px] animate-podium-1 z-20">
                  {classResults[0] && (
                    <>
                      <div className="relative mb-2 flex justify-center w-full">
                        <img
                          src={ANH_HANG_1}
                          alt="1st"
                          className="w-32 h-32 object-contain drop-shadow-[0_15px_20px_rgba(162,109,206,0.4)] z-10"
                        />
                        <Trophy
                          size={48}
                          className="text-[#F29BCB] drop-shadow-lg absolute bottom-2 -right-4 z-20 transform rotate-12"
                          fill="currentColor"
                        />
                      </div>
                      <p className="font-black text-lg text-[#A26DCE] truncate w-full text-center mb-3 bg-white px-4 py-1.5 rounded-full backdrop-blur-sm border border-[#EEDDF7] shadow-md">
                        {classResults[0].studentName}
                      </p>
                      <div className="w-full h-40 bg-gradient-to-t from-[#D5B3E8] to-[#F4E8FB] rounded-t-[2rem] border-t-4 border-[#A26DCE] shadow-[0_0_30px_rgba(162,109,206,0.5)] relative overflow-hidden flex justify-center">
                        <div
                          className="absolute inset-0 bg-white opacity-30 animate-pulse"
                          style={{ animationDuration: '2s' }}
                        ></div>
                        <span className="mt-6 text-6xl font-black text-[#A26DCE]/30">
                          1
                        </span>
                      </div>
                    </>
                  )}
                </div>

                {/* HẠNG 3 */}
                <div className="flex flex-col items-center w-1/4 max-w-[150px] animate-podium-3 z-0">
                  {classResults[2] && (
                    <>
                      <div className="relative mb-1 flex justify-center w-full">
                        <img
                          src={ANH_HANG_3}
                          alt="3rd"
                          className="w-20 h-20 object-contain drop-shadow-[0_10px_15px_rgba(162,109,206,0.3)] z-10"
                        />
                        <Trophy
                          size={28}
                          className="text-[#ECA591] drop-shadow-md absolute bottom-0 -right-2 z-20 transform rotate-12"
                          fill="currentColor"
                        />
                      </div>
                      <p className="font-bold text-[#866398] truncate w-full text-center mb-3 bg-white/80 px-3 py-1 rounded-full backdrop-blur-sm border border-[#EEDDF7]">
                        {classResults[2].studentName}
                      </p>
                      <div className="w-full h-20 bg-gradient-to-t from-[#F8E1F4] to-[#FFF0F8] rounded-t-[2rem] border-t-4 border-[#F2B6C9] shadow-[0_0_15px_rgba(242,182,201,0.4)] relative overflow-hidden flex justify-center">
                        <div className="absolute inset-0 bg-white opacity-50"></div>
                        <span className="mt-2 text-3xl font-black text-[#ECA591]/40">
                          3
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* LEADERBOARD */}
            <div className="bg-white/90 backdrop-blur-xl rounded-[2.5rem] border border-[#EEDDF7] shadow-[0_20px_50px_rgba(162,109,206,0.1)] flex flex-col min-h-[300px] overflow-hidden relative z-10">
              <div className="flex gap-2 px-6 pt-4 border-b border-[#EEDDF7] bg-[#FCF9FF]">
                <button className="px-6 py-3 border-b-2 border-[#A26DCE] text-[#8C5BB5] font-black text-sm tracking-wide rounded-t-xl bg-white">
                  Bảng Xếp Hạng
                </button>
              </div>
              <div className="flex justify-between items-center px-6 py-4 bg-white border-b border-[#F4E8FB]">
                <span className="text-[#866398] text-sm font-black">
                  {classResults.length} Học Sinh Đã Tham Gia
                </span>
                <label className="flex items-center gap-2 text-[#866398] text-sm cursor-pointer hover:text-[#A26DCE]">
                  <span className="text-xs uppercase tracking-wider font-black">
                    Chỉ hiện Top 5
                  </span>
                  <input
                    type="checkbox"
                    className="rounded bg-[#FCF9FF] border-[#C3A9D1] text-[#A26DCE] focus:ring-[#A26DCE] w-4 h-4 cursor-pointer"
                  />
                </label>
              </div>
              <div className="flex items-center px-8 py-3 text-[#A688B5] text-xs font-black uppercase tracking-wider bg-[#FCF9FF] border-b border-[#EEDDF7]">
                <div className="w-12">Hạng</div>
                <div className="w-56 pl-2">Tên Học Sinh</div>
                <div className="flex-1 text-center hidden md:block">
                  Tiến trình (Thời gian & Lỗi)
                </div>
                <div className="w-24 text-right">Điểm</div>
                <div className="w-8"></div>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FCF9FF]">
                {classResults.length === 0 ? (
                  <div className="text-center py-10 text-[#C3A9D1] font-bold">
                    Chưa có kết quả nào...
                  </div>
                ) : (
                  classResults.map((result, index) => (
                    <div
                      key={result.id}
                      className="bg-white rounded-2xl p-3 flex items-center gap-4 border border-[#EEDDF7] hover:border-[#D5B3E8] hover:shadow-md transition-all group"
                    >
                      <span className="w-8 text-center text-[#C3A9D1] font-black">
                        {index + 1}
                      </span>
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#EEDDF7] to-[#F4E8FB] flex items-center justify-center text-[#A26DCE] font-black flex-shrink-0 shadow-sm border border-[#D5B3E8]">
                        {result.studentName.charAt(0).toUpperCase()}
                      </div>
                      <span className="w-32 md:w-48 text-[#4A3B52] font-black truncate text-base">
                        {result.studentName}
                      </span>
                      <div className="flex-1 h-7 bg-[#FCF9FF] rounded-full overflow-hidden flex shadow-inner relative hidden md:flex items-center border border-[#EEDDF7]">
                        <div
                          className="h-full bg-gradient-to-r from-[#D5B3E8] to-[#A26DCE] transition-all duration-1000 flex items-center justify-end px-3"
                          style={{
                            width: `${Math.min(
                              100,
                              Math.max(15, (result.score / 50) * 100)
                            )}%`,
                          }}
                        >
                          <span className="text-[11px] font-black text-white drop-shadow-sm whitespace-nowrap">
                            ⏱ {result.timeElapsed}s
                          </span>
                        </div>
                        {result.mistakes > 0 && (
                          <div
                            className="h-full bg-[#F29BCB] opacity-90 flex items-center justify-center px-2 border-l border-white/30"
                            style={{
                              width: `${Math.min(25, result.mistakes * 5)}%`,
                            }}
                          >
                            <span className="text-[11px] font-black text-white drop-shadow-sm whitespace-nowrap">
                              ✖ {result.mistakes}
                            </span>
                          </div>
                        )}
                      </div>
                      <span className="w-20 text-right text-[#8C5BB5] font-black text-lg">
                        {result.score}{' '}
                        <span className="text-[10px] text-[#C3A9D1] opacity-0 group-hover:opacity-100">
                          đ
                        </span>
                      </span>
                      <button
                        onClick={() => handleDeleteScore(result.id)}
                        title="Xóa kết quả"
                        className="w-8 flex justify-end text-[#C3A9D1] hover:text-[#E65A8D] transition-colors"
                      >
                        <X size={18} strokeWidth={3} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </WaygroundBg>
  );

  return (
    <>
      <style
        dangerouslySetInnerHTML={{
          __html: `
        @import url('https://fonts.googleapis.com/css2?family=Dancing+Script:wght@700&family=Nunito:wght@400;600;700;800;900&display=swap');
        .font-nunito { font-family: 'Nunito', sans-serif !important; }
        .font-dancing { font-family: 'Dancing Script', cursive !important; }
        
        @keyframes slideUpFade {
          from { opacity: 0; transform: translateY(40px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slideUpFade { animation: slideUpFade 0.5s ease-out forwards; }
        .animate-podium-1 { animation: slideUpFade 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-podium-2 { animation: slideUpFade 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.2s forwards; opacity: 0; }
        .animate-podium-3 { animation: slideUpFade 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.4s forwards; opacity: 0; }
        
        .animate-shake { animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both; }
        @keyframes shake { 
          10%, 90% { transform: translate3d(-1px, 0, 0); }
          20%, 80% { transform: translate3d(2px, 0, 0); }
          30%, 50%, 70% { transform: translate3d(-4px, 0, 0); }
          40%, 60% { transform: translate3d(4px, 0, 0); }
        }
        
        /* HIỆU ỨNG PHÁO HOA TONE TÍM/HỒNG TỰ NHIÊN */
        @keyframes firework-anim {
          0% { transform: translate(var(--x), var(--initialY)); width: var(--initialSize); opacity: 1; }
          50% { width: 0.5vmin; opacity: 1; }
          100% { width: var(--finalSize); opacity: 0; }
        }
        .firework {
          --initialSize: 1vmin;
          --finalSize: 55vmin;
          --particleSize: 1.5vmin;
          --color1: #A26DCE; --color2: #F29BCB; --color3: #D5B3E8; --color4: #F8E1F4; --color5: #FFFFFF; --color6: #ECA591;
          animation: firework-anim 2s infinite;
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, var(--y));
          width: var(--initialSize);
          aspect-ratio: 1;
          background:
            radial-gradient(circle, var(--color1) var(--particleSize), #0000 0) 50% 0%,
            radial-gradient(circle, var(--color2) var(--particleSize), #0000 0) 100% 50%,
            radial-gradient(circle, var(--color3) var(--particleSize), #0000 0) 50% 100%,
            radial-gradient(circle, var(--color4) var(--particleSize), #0000 0) 0% 50%,
            radial-gradient(circle, var(--color5) var(--particleSize), #0000 0) 80% 90%,
            radial-gradient(circle, var(--color6) var(--particleSize), #0000 0) 95% 90%,
            radial-gradient(circle, var(--color1) var(--particleSize), #0000 0) 90% 70%,
            radial-gradient(circle, var(--color2) var(--particleSize), #0000 0) 100% 60%,
            radial-gradient(circle, var(--color3) var(--particleSize), #0000 0) 55% 80%,
            radial-gradient(circle, var(--color4) var(--particleSize), #0000 0) 70% 77%,
            radial-gradient(circle, var(--color5) var(--particleSize), #0000 0) 22% 90%,
            radial-gradient(circle, var(--color6) var(--particleSize), #0000 0) 45% 90%,
            radial-gradient(circle, var(--color1) var(--particleSize), #0000 0) 33% 70%,
            radial-gradient(circle, var(--color2) var(--particleSize), #0000 0) 10% 60%,
            radial-gradient(circle, var(--color3) var(--particleSize), #0000 0) 31% 80%,
            radial-gradient(circle, var(--color4) var(--particleSize), #0000 0) 28% 77%,
            radial-gradient(circle, var(--color5) var(--particleSize), #0000 0) 13% 72%,
            radial-gradient(circle, var(--color6) var(--particleSize), #0000 0) 80% 10%,
            radial-gradient(circle, var(--color1) var(--particleSize), #0000 0) 95% 14%,
            radial-gradient(circle, var(--color2) var(--particleSize), #0000 0) 90% 23%,
            radial-gradient(circle, var(--color3) var(--particleSize), #0000 0) 100% 43%,
            radial-gradient(circle, var(--color4) var(--particleSize), #0000 0) 85% 27%,
            radial-gradient(circle, var(--color5) var(--particleSize), #0000 0) 77% 37%,
            radial-gradient(circle, var(--color6) var(--particleSize), #0000 0) 60% 7%;
          background-size: var(--initialSize) var(--initialSize);
          background-repeat: no-repeat;
        }

        ::-webkit-scrollbar { width: 8px; }
        ::-webkit-scrollbar-track { background: #FCF9FF; border-radius: 10px; }
        ::-webkit-scrollbar-thumb { background: #D5B3E8; border-radius: 10px; border: 2px solid #FCF9FF; }
        ::-webkit-scrollbar-thumb:hover { background: #A26DCE; }
      `,
        }}
      />

      <div className="font-nunito h-full overflow-hidden overscroll-none">
        {!user && !authError ? (
          <div className="min-h-screen flex items-center justify-center bg-[#FBF7FF]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-[#A26DCE]"></div>
          </div>
        ) : role === null ? (
          renderRoleSelection()
        ) : role === 'teacher' ? (
          renderTeacherDashboard()
        ) : gameState === 'start' ? (
          renderStudentLogin()
        ) : gameState === 'waitingRoom' ? (
          renderWaitingRoom()
        ) : gameState === 'playing' ? (
          renderGame()
        ) : gameState === 'end' ? (
          renderGameEnd()
        ) : null}
      </div>
    </>
  );
}
