import { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Download,
  ExternalLink,
  ShieldOff,
  X,
  LogOut,
  User as UserIcon,
  Key,
  ShieldCheck,
  LayoutDashboard,
  ShoppingBag,
  CreditCard,
  PlusCircle,
  Clock,
  ShieldAlert,
  CheckCheck,
  Ban,
  Lock,
  Sparkles,
  Copy,
  MessageCircle,
} from 'lucide-react';
import { auth, db, testConnection } from './firebase';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  collection,
  query,
  where,
  getDocs,
  addDoc,
  updateDoc,
  increment,
  onSnapshot,
} from 'firebase/firestore';

const PLAY_STORE_PROTECT_URL =
  'intent://com.google.android.gsf.login.LoginActivity/#Intent;scheme=android-app;end';
const ALIEN_KG_DOWNLOAD_URL = 'https://upweb.online/alientool/alien.apk';
const WHATSAPP_SUPPORT_URL = 'https://wa.me/5587981392924';

type ActiveModal = 'play-protect' | 'download' | 'auth' | null;
type AuthMode = 'signin' | 'signup';
type ActiveTab = 'dashboard' | 'orders' | 'credits' | 'admin';

const OWNER_EMAIL = 'mucilonfrptools@gmail.com';
const CODE_COST = 34.99;
const EXPIRATION_HOURS = 6;

function AlienLogoFallback() {
  return (
    <div
      className="flex h-full w-full items-center justify-center rounded-full border border-[#a547ff]/50 bg-[#0d0618]"
      style={{
        boxShadow:
          'inset 0 0 24px rgba(165, 71, 255, 0.45), 0 0 36px rgba(165, 71, 255, 0.25)',
      }}
    >
      <svg
        viewBox="0 0 120 120"
        className="h-24 w-24"
        fill="none"
        aria-hidden="true"
      >
        <circle
          cx="60"
          cy="60"
          r="52"
          stroke="url(#ringGrad)"
          strokeWidth="3"
        />
        <path
          d="M60 22c-19 0-30 14-30 33 0 21 17 44 30 44s30-23 30-44c0-19-11-33-30-33Z"
          fill="#10081c"
          stroke="#b581ef"
          strokeWidth="2"
        />
        <path
          d="M39 54c8 1 16 8 18 17-10-1-17-7-18-17Z"
          fill="#a547ff"
        />
        <path
          d="M81 54c-8 1-16 8-18 17 10-1 17-7 18-17Z"
          fill="#a547ff"
        />
        <defs>
          <linearGradient id="ringGrad" x1="0" y1="0" x2="120" y2="120">
            <stop offset="0%" stopColor="#d2a8ff" />
            <stop offset="100%" stopColor="#a547ff" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

export default function App() {
  const [logoError, setLogoError] = useState(false);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [authMode, setAuthMode] = useState<AuthMode>('signin');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [usernameInput, setUsernameInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<any>(null);
  const [initializing, setInitializing] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionLoadingText, setActionLoadingText] = useState('Carregando Alien Tool...');

  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [orders, setOrders] = useState<any[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [generatedKeys, setGeneratedKeys] = useState<any[]>([]);
  const [adminOrders, setAdminOrders] = useState<any[]>([]);
  const [adminLoading, setAdminLoading] = useState(false);

  const [creditAmount, setCreditAmount] = useState(50);
  const [creditLoading, setCreditLoading] = useState(false);
  const [creditSuccess, setCreditSuccess] = useState<string | null>(null);

  const [generatingKey, setGeneratingKey] = useState(false);
  const [generationSuccess, setGenerationSuccess] = useState<string | null>(null);
  const [generationError, setGenerationError] = useState<string | null>(null);

  const [licenseInput, setLicenseInput] = useState('');
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [playProtectDone, setPlayProtectDone] = useState(false);
  const [copiedKeyId, setCopiedKeyId] = useState<string | null>(null);

  useEffect(() => {
    testConnection();
    let unsubUser: (() => void) | undefined;
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        try {
          const userDocRef = doc(db, 'users', user.uid);
          const userDocSnap = await getDoc(userDocRef);
          const isOwner = user.email?.toLowerCase() === OWNER_EMAIL;
          if (userDocSnap.exists()) {
            const data = userDocSnap.data();
            if (!isOwner && data.credits !== 0) {
              await updateDoc(userDocRef, { credits: 0 });
              data.credits = 0;
            }
            setUserData(data);
          } else {
            const profile = {
              uid: user.uid,
              email: user.email || '',
              username: isOwner ? 'Dono (Mucilon)' : (user.email?.split('@')[0] || 'Usuário'),
              createdAt: new Date().toISOString(),
              licenseKey: isOwner ? 'ALIEN-OWNER-MASTER-KEY' : 'ALIEN-' + Math.random().toString(36).substring(2, 10).toUpperCase(),
              role: isOwner ? 'owner' : 'user',
              credits: isOwner ? 99999 : 0,
            };
            await setDoc(userDocRef, profile);
            setUserData(profile);
          }

          if (unsubUser) unsubUser();
          unsubUser = onSnapshot(userDocRef, (docSnap) => {
            if (docSnap.exists()) {
              setUserData(docSnap.data());
            }
          });

          fetchUserData(user.uid, user.email?.toLowerCase() === OWNER_EMAIL);
        } catch (err) {
          console.error('Erro ao carregar perfil:', err);
        }
      } else {
        if (unsubUser) unsubUser();
        setUserData(null);
        setOrders([]);
        setGeneratedKeys([]);
      }
      setInitializing(false);
      setActionLoading(false);
    });
    return () => {
      unsubscribe();
      if (unsubUser) unsubUser();
    };
  }, []);

  const fetchUserData = async (uid: string, isOwner: boolean) => {
    setOrdersLoading(true);
    try {
      const qOrders = query(collection(db, 'orders'), where('uid', '==', uid));
      const querySnap = await getDocs(qOrders);
      const listOrders: any[] = [];
      querySnap.forEach((docSnap) => {
        listOrders.push({ id: docSnap.id, ...docSnap.data() });
      });
      listOrders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setOrders(listOrders);

      const qKeys = query(collection(db, 'generatedKeys'), where('uid', '==', uid));
      const keySnap = await getDocs(qKeys);
      const listKeys: any[] = [];
      keySnap.forEach((docSnap) => {
        listKeys.push({ id: docSnap.id, ...docSnap.data() });
      });
      listKeys.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setGeneratedKeys(listKeys);

      if (isOwner) {
        setAdminLoading(true);
        const allSnap = await getDocs(collection(db, 'orders'));
        const allList: any[] = [];
        allSnap.forEach((docSnap) => {
          allList.push({ id: docSnap.id, ...docSnap.data() });
        });
        allList.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setAdminOrders(allList);
        setAdminLoading(false);
      }
    } catch (err) {
      console.error('Erro ao buscar dados:', err);
    } finally {
      setOrdersLoading(false);
    }
  };

  useEffect(() => {
    if (!activeModal) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveModal(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeModal]);

  const handleOpenPlayProtect = (e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    setPlayProtectDone(true);
    window.location.href = PLAY_STORE_PROTECT_URL;
  };

  const handleOpenDownload = () => {
    setLicenseInput('');
    setDownloadError(null);
    setActiveModal('download');
  };

  const handleVerifyAndDownload = async (e: React.FormEvent) => {
    e.preventDefault();
    setDownloadError(null);

    const cleanInput = licenseInput.trim().toUpperCase();
    const userKey = userData?.licenseKey?.toUpperCase() || '';
    const isOwnerUser = currentUser?.email?.toLowerCase() === OWNER_EMAIL || userData?.role === 'owner';

    const foundKeyDoc = generatedKeys.find((k) => k.keyCode.toUpperCase() === cleanInput);

    if (!cleanInput) {
      setDownloadError('Por favor, insira seu código de licença.');
      return;
    }

    if (cleanInput === 'ALIEN-OWNER-MASTER-KEY' || isOwnerUser) {
      triggerDownloadFile();
      return;
    }

    if (cleanInput === userKey) {
      triggerDownloadFile();
      return;
    }

    if (foundKeyDoc) {
      if (foundKeyDoc.used) {
        setDownloadError('Este código de licença já foi utilizado (uso único).');
        return;
      }

      const createdAtTime = new Date(foundKeyDoc.createdAt).getTime();
      const nowTime = new Date().getTime();
      const hoursElapsed = (nowTime - createdAtTime) / (1000 * 60 * 60);

      if (hoursElapsed > EXPIRATION_HOURS) {
        setDownloadError('Este código expirou (prazo de 6 horas ultrapassado). Gere um novo código.');
        return;
      }

      try {
        await updateDoc(doc(db, 'generatedKeys', foundKeyDoc.id), { used: true });
        triggerDownloadFile();
      } catch (err) {
        console.error('Erro ao atualizar chave:', err);
        triggerDownloadFile();
      }
      return;
    }

    setDownloadError('Código de licença inválido, expirado ou já utilizado. Verifique seu código.');
  };

  const triggerDownloadFile = () => {
    const link = document.createElement('a');
    link.href = ALIEN_KG_DOWNLOAD_URL;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setActiveModal(null);
  };

  const handleGenerateUniqueKey = async () => {
    if (!currentUser || !userData) return;
    setGenerationError(null);
    setGenerationSuccess(null);

    const currentCredits = userData.credits || 0;
    if (currentCredits < CODE_COST) {
      setGenerationError(`Créditos insuficientes. Cada código custa R$ ${CODE_COST.toFixed(2)} (${CODE_COST} Créditos). Adicione mais créditos.`);
      return;
    }

    setGeneratingKey(true);
    try {
      const part1 = Math.random().toString(36).substring(2, 6).toUpperCase();
      const part2 = Math.random().toString(36).substring(2, 6).toUpperCase();
      const part3 = Math.random().toString(36).substring(2, 6).toUpperCase();
      const part4 = Math.random().toString(36).substring(2, 6).toUpperCase();
      const newKeyString = `${part1}-${part2}-${part3}-${part4}`;

      await addDoc(collection(db, 'generatedKeys'), {
        uid: currentUser.uid,
        keyCode: newKeyString,
        cost: CODE_COST,
        used: false,
        createdAt: new Date().toISOString(),
      });

      const userRef = doc(db, 'users', currentUser.uid);
      await updateDoc(userRef, {
        credits: increment(-CODE_COST),
      });

      setUserData((prev: any) => ({
        ...prev,
        credits: Number(((prev.credits || 0) - CODE_COST).toFixed(2)),
      }));

      setGenerationSuccess(`Código único gerado: ${newKeyString} (Expira em 6h, uso único)`);
      fetchUserData(currentUser.uid, isOwnerUser);
    } catch (err: any) {
      setGenerationError(err.message || 'Erro ao gerar código único.');
    } finally {
      setGeneratingKey(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);

    const emailTrim = emailInput.trim().toLowerCase();
    const isOwnerLogin = emailTrim === OWNER_EMAIL;

    if (authMode === 'signup' && isOwnerLogin && passwordInput !== 'Alientool00') {
      setAuthError('Senha incorreta para a conta de Dono.');
      setAuthLoading(false);
      return;
    }

    try {
      if (authMode === 'signup') {
        if (!emailTrim || !passwordInput.trim() || !usernameInput.trim()) {
          throw new Error('Por favor, preencha todos os campos (E-mail, Nome de usuário, Senha).');
        }
        if (passwordInput.length < 6) {
          throw new Error('A senha deve ter pelo menos 6 caracteres.');
        }

        let cred;
        try {
          cred = await createUserWithEmailAndPassword(auth, emailTrim, passwordInput);
        } catch (err: any) {
          if (err.message && err.message.includes('auth/email-already-in-use')) {
            cred = await signInWithEmailAndPassword(auth, emailTrim, passwordInput);
          } else {
            throw err;
          }
        }

        const userDocRef = doc(db, 'users', cred.user.uid);
        const userDocSnap = await getDoc(userDocRef);
        if (userDocSnap.exists()) {
          setUserData(userDocSnap.data());
        } else {
          const isOwner = emailTrim === OWNER_EMAIL;
          const profile = {
            uid: cred.user.uid,
            email: emailTrim,
            username: isOwner ? 'Dono (Mucilon)' : usernameInput.trim(),
            createdAt: new Date().toISOString(),
            licenseKey: isOwner ? 'ALIEN-OWNER-MASTER-KEY' : 'ALIEN-' + Math.random().toString(36).substring(2, 10).toUpperCase(),
            role: isOwner ? 'owner' : 'user',
            credits: isOwner ? 99999 : 0,
          };
          await setDoc(userDocRef, profile);
          setUserData(profile);
        }
        setActiveModal(null);
      } else {
        if (!emailTrim || !passwordInput.trim()) {
          throw new Error('Por favor, insira o E-mail e a Senha.');
        }

        let cred;
        try {
          cred = await signInWithEmailAndPassword(auth, emailTrim, passwordInput);
        } catch (signInErr: any) {
          if (isOwnerLogin && (signInErr.message?.includes('auth/user-not-found') || signInErr.message?.includes('auth/invalid-credential'))) {
            cred = await createUserWithEmailAndPassword(auth, OWNER_EMAIL, passwordInput);
          } else {
            throw signInErr;
          }
        }

        const userDocRef = doc(db, 'users', cred.user.uid);
        const userDocSnap = await getDoc(userDocRef);
        if (userDocSnap.exists()) {
          setUserData(userDocSnap.data());
        } else {
          const isOwner = emailTrim === OWNER_EMAIL;
          const profile = {
            uid: cred.user.uid,
            email: emailTrim,
            username: isOwner ? 'Dono (Mucilon)' : emailTrim.split('@')[0],
            createdAt: new Date().toISOString(),
            licenseKey: isOwner ? 'ALIEN-OWNER-MASTER-KEY' : 'ALIEN-' + Math.random().toString(36).substring(2, 10).toUpperCase(),
            role: isOwner ? 'owner' : 'user',
            credits: isOwner ? 99999 : 0,
          };
          await setDoc(userDocRef, profile, { merge: true });
          setUserData(profile);
        }
        setActiveModal(null);
      }
    } catch (err: any) {
      let msg = err.message || 'Falha na autenticação.';
      if (msg.includes('auth/invalid-credential') || msg.includes('auth/wrong-password') || msg.includes('auth/user-not-found')) {
        msg = 'E-mail ou senha inválidos. Verifique suas credenciais.';
      } else if (msg.includes('auth/email-already-in-use')) {
        msg = 'Este e-mail já está cadastrado. Faça login.';
      }
      setAuthError(msg);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    setActionLoadingText('Saindo da conta...');
    setActionLoading(true);
    try {
      await signOut(auth);
      setCurrentUser(null);
      setUserData(null);
      setActiveTab('dashboard');
    } catch (err) {
      console.error('Erro ao sair:', err);
      setActionLoading(false);
    }
  };

  const handleAddCredits = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !userData) return;
    setCreditLoading(true);
    setCreditSuccess(null);

    try {
      await addDoc(collection(db, 'orders'), {
        uid: currentUser.uid,
        userEmail: currentUser.email || 'Usuário',
        title: `Solicitação de Recarga (${creditAmount} Créditos)`,
        amount: creditAmount,
        status: 'Pendente',
        createdAt: new Date().toISOString(),
      });

      setCreditSuccess(`Solicitação enviada! Os créditos cairão após a confirmação do pagamento pelo Dono (Chave PIX: 87981392924 - Gustavo Costa Silva).`);
      fetchUserData(currentUser.uid, isOwnerUser);
      setTimeout(() => {
        setActiveTab('orders');
        setCreditSuccess(null);
      }, 2500);
    } catch (err) {
      console.error('Erro ao solicitar créditos:', err);
    } finally {
      setCreditLoading(false);
    }
  };

  const handleApproveOrder = async (orderId: string, orderUid: string, amount: number) => {
    try {
      const orderRef = doc(db, 'orders', orderId);
      await updateDoc(orderRef, { status: 'Aprovado' });

      const userRef = doc(db, 'users', orderUid);
      await updateDoc(userRef, {
        credits: increment(amount),
      });

      if (currentUser) {
        fetchUserData(currentUser.uid, true);
      }
    } catch (err) {
      console.error('Erro ao aprovar pedido:', err);
    }
  };

  const handleRejectOrder = async (orderId: string) => {
    try {
      const orderRef = doc(db, 'orders', orderId);
      await updateDoc(orderRef, { status: 'Recusado' });

      if (currentUser) {
        fetchUserData(currentUser.uid, true);
      }
    } catch (err) {
      console.error('Erro ao recusar pedido:', err);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKeyId(id);
    setTimeout(() => setCopiedKeyId(null), 2000);
  };

  if (initializing || actionLoading) {
    return (
      <div className="flex min-h-svh w-full items-center justify-center bg-[#040309] text-[#b9abcf]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#a547ff] border-t-transparent" />
          <p className="text-sm font-medium tracking-wide">{actionLoadingText}</p>
        </div>
      </div>
    );
  }

  const isOwnerUser = currentUser?.email?.toLowerCase() === OWNER_EMAIL || userData?.role === 'owner';
  const displayEmail = isOwnerUser ? 'mucilon••••••@gmail.com' : (currentUser?.email || '');

  return (
    <div className="relative flex min-h-svh w-full flex-col items-center justify-between overflow-hidden bg-[#040309] px-5 py-6 sm:px-8 sm:py-8">
      {/* Aura violeta superior */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px]"
        style={{
          background:
            'radial-gradient(ellipse 640px 380px at 50% 6%, rgba(124, 48, 210, 0.30) 0%, rgba(44, 16, 78, 0.22) 45%, transparent 78%)',
        }}
      />

      {/* Grade violeta sutil */}
      <div
        aria-hidden="true"
        className="alien-grid-overlay pointer-events-none absolute inset-0"
      />

      {/* Vinheta inferior */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-[#030207] to-transparent"
      />

      {/* Barra de Navegação Superior com Saldo de Créditos Próximo ao Botão Sair */}
      <header className="relative z-20 flex w-full max-w-[1120px] items-center justify-between gap-4 py-3">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-[#a547ff]/40 shadow-[0_0_12px_rgba(165,71,255,0.3)]">
            <img
              src="/assets/alien-logo.png"
              alt="Alien Tool"
              className="h-full w-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <span className="alien-title-gradient font-[var(--font-display)] text-[17px] font-bold tracking-wider uppercase sm:text-[19px]">
            Alien Tool
          </span>
        </div>

        <div className="flex items-center gap-3">
          {currentUser ? (
            <div className="flex items-center gap-3">
              {/* Saldo de Créditos em cima só o valor */}
              <div className="flex items-center gap-1.5 rounded-xl border border-[#a547ff]/30 bg-[#160b28] px-3 py-1.5 shadow-sm">
                <CreditCard className="h-4 w-4 text-[#c89eff]" />
                <span className="text-xs font-mono font-bold text-white">
                  {userData?.credits ?? 0}
                </span>
              </div>

              <div className="hidden sm:flex flex-col text-right">
                <div className="flex items-center justify-end gap-1.5">
                  <span className="text-xs font-semibold text-white">
                    {userData?.username || currentUser.email?.split('@')[0]}
                  </span>
                  {isOwnerUser && (
                    <span className="inline-flex items-center gap-0.5 rounded bg-[#a547ff]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#d9aaff] border border-[#a547ff]/40">
                      <ShieldCheck className="h-3 w-3" />
                      DONO
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-mono text-[#a799bd]">
                  {displayEmail}
                </span>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="alien-btn-secondary flex h-10 cursor-pointer items-center gap-2 rounded-xl px-4 text-xs font-semibold text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sair</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setAuthMode('signin');
                setAuthError(null);
                setActiveModal('auth');
              }}
              className="alien-btn-primary flex h-10 cursor-pointer items-center gap-2 rounded-xl px-5 text-xs font-semibold text-white"
            >
              <UserIcon className="h-3.5 w-3.5" />
              <span>Minha Conta</span>
            </button>
          )}
        </div>
      </header>

      {/* Menu de Submenu (Dashboard - Meus Pedidos - Adicionar Créditos) */}
      {currentUser && (
        <nav aria-label="Navegação da Conta" className="relative z-20 mt-4 flex w-full max-w-[440px] rounded-xl bg-[#120a1f] p-1 border border-[#4c3762]/50">
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-semibold transition-all ${
              activeTab === 'dashboard'
                ? 'bg-[#a547ff] text-white shadow-md'
                : 'text-[#a799bd] hover:text-white'
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            <span>Dashboard</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-semibold transition-all ${
              activeTab === 'orders'
                ? 'bg-[#a547ff] text-white shadow-md'
                : 'text-[#a799bd] hover:text-white'
            }`}
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Meus Pedidos</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('credits')}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-semibold transition-all ${
              activeTab === 'credits'
                ? 'bg-[#a547ff] text-white shadow-md'
                : 'text-[#a799bd] hover:text-white'
            }`}
          >
            <PlusCircle className="h-4 w-4" />
            <span>Adicionar Créditos</span>
          </button>
          {isOwnerUser && (
            <button
              type="button"
              onClick={() => setActiveTab('admin')}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-semibold transition-all ${
                activeTab === 'admin'
                  ? 'bg-[#a547ff] text-white shadow-md'
                  : 'text-[#a799bd] hover:text-white'
              }`}
            >
              <ShieldAlert className="h-4 w-4" />
              <span>Painel Dono</span>
            </button>
          )}
        </nav>
      )}

      {/* Container Principal */}
      <main className="relative z-10 my-auto flex w-full max-w-[440px] flex-col items-center py-6">
        {(!currentUser || activeTab === 'dashboard') && (
          <>
            {/* Foto no início do site (screen2) */}
            <div className="relative mb-6 w-full overflow-hidden rounded-[20px] border border-[#a547ff]/40 shadow-[0_12px_36px_rgba(0,0,0,0.75)]">
              <img
                src="/assets/alien-software-preview.jpg"
                alt="Alien Tool Software Preview"
                className="w-full object-cover select-none"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#040309] via-transparent to-transparent opacity-60" />
            </div>

            {/* Título */}
            <h1 className="alien-title-gradient text-center font-[var(--font-display)] text-[26px] leading-tight font-bold tracking-[0.14em] uppercase sm:text-[31px]">
              Alien Tool
            </h1>

            {/* Slogan */}
            <p className="mt-2.5 text-center text-[11px] font-medium tracking-[0.28em] text-[#8d6cb4] uppercase sm:text-[11.5px]">
              Uma Ferramenta <span className="mx-1.5 opacity-80">·</span> Controle Total
            </p>

            {/* Cards de Ação */}
            <div className="mt-9 flex w-full flex-col gap-5 sm:mt-10 sm:gap-5">
              {/* Card 1 */}
              <section className="alien-card rounded-[20px] px-6 py-6 sm:px-7 sm:py-7">
                <h2 className="text-[18px] leading-snug font-semibold tracking-[0.01em] text-white sm:text-[19px]">
                  Abra o Alien Tool para gerar a Chave
                </h2>
                <p className="mt-2.5 text-[14.5px] leading-[1.6] text-[#a799bd] sm:text-[15px]">
                  Inicie o Alien Tool em seu computador e gere sua chave de ativação.
                </p>
                {currentUser && userData?.licenseKey && (
                  <div className="mt-4 flex items-center justify-between rounded-xl border border-[#a547ff]/30 bg-[#160d28] px-4 py-2.5">
                    <div className="flex items-center gap-2">
                      <Key className="h-4 w-4 text-[#c89eff]" />
                      <span className="text-xs font-mono text-white tracking-wider">
                        {userData.licenseKey}
                      </span>
                    </div>
                    <span className="text-[11px] font-medium text-[#c89eff]">
                      {isOwnerUser ? 'Licença Master (Dono)' : 'Licença Principal'}
                    </span>
                  </div>
                )}
              </section>

              {/* Card 2 (Desativar Play Protect) */}
              <section className="alien-card rounded-[20px] px-6 py-6 sm:px-7 sm:py-7">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-[18px] leading-snug font-semibold tracking-[0.01em] text-white sm:text-[19px]">
                    Desativar o Play Protect
                  </h2>
                  {playProtectDone && (
                    <span className="inline-flex shrink-0 items-center gap-1 pt-1 text-[12px] font-medium text-[#c89eff]">
                      <Check className="h-3.5 w-3.5" />
                      Aberto
                    </span>
                  )}
                </div>
                <p className="mt-2.5 text-[14.5px] leading-[1.6] text-[#a799bd] sm:text-[15px]">
                  Abra a configuração e desative a proteção antes de continuar.
                </p>
                <button
                  type="button"
                  onClick={handleOpenPlayProtect}
                  className="alien-btn-secondary mt-5 flex h-[54px] w-full cursor-pointer items-center justify-center rounded-[14px] px-6 text-[15px] font-semibold tracking-[0.01em] whitespace-nowrap text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b56eff]"
                >
                  Desativar Play Protect
                </button>
              </section>

              {/* Card 3 (Baixar e instalar) */}
              <section className="alien-card rounded-[20px] px-6 py-6 sm:px-7 sm:py-7">
                <h2 className="text-[18px] leading-snug font-semibold tracking-[0.01em] text-white sm:text-[19px]">
                  Baixar e instalar o Alien KG
                </h2>
                <p className="mt-2.5 text-[14.5px] leading-[1.6] text-[#a799bd] sm:text-[15px]">
                  Insira seu código de licença para desbloquear e iniciar o download.
                </p>
                <button
                  type="button"
                  onClick={handleOpenDownload}
                  className="alien-btn-primary mt-5 flex h-[54px] w-full cursor-pointer items-center justify-center gap-2 rounded-[14px] px-6 text-[15px] font-semibold tracking-[0.01em] whitespace-nowrap text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d9aaff]"
                >
                  <Lock className="h-4 w-4" />
                  <span>Baixar e instalar o Alien KG</span>
                </button>
              </section>
            </div>
          </>
        )}

        {currentUser && activeTab === 'orders' && (
          <div className="flex w-full flex-col gap-5">
            {/* Gerador de Código Único por 34,99 */}
            <div className="alien-card rounded-[22px] p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2a1348] text-[#e0bdff] border border-[#a547ff]/40">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-[18px] font-bold text-white">Gerar Código Único</h2>
                  <p className="text-xs text-[#a799bd]">Custo: R$ {CODE_COST.toFixed(2)} por código</p>
                </div>
              </div>
              <p className="text-xs text-[#a799bd] mb-5 leading-relaxed">
                Utilize seus créditos para gerar um novo código de ativação exclusivo (Formato XXXXX-XXXX-XXXX-XXXX, válido por 6 horas e uso único).
              </p>

              {generationSuccess && (
                <div className="mb-4 rounded-xl border border-emerald-500/40 bg-emerald-950/40 p-3 text-xs text-emerald-200">
                  {generationSuccess}
                </div>
              )}
              {generationError && (
                <div className="mb-4 rounded-xl border border-red-500/30 bg-red-950/40 p-3 text-xs text-red-200">
                  {generationError}
                </div>
              )}

              <button
                type="button"
                disabled={generatingKey}
                onClick={handleGenerateUniqueKey}
                className="alien-btn-primary flex h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-[14px] px-5 text-sm font-semibold text-white disabled:opacity-50"
              >
                {generatingKey ? (
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Gerar Código Único (R$ {CODE_COST.toFixed(2)})</span>
                  </>
                )}
              </button>
            </div>

            {/* Códigos Gerados */}
            {generatedKeys.length > 0 && (
              <div className="alien-card rounded-[22px] p-6">
                <h3 className="text-base font-bold text-white mb-1">Seus Códigos Gerados</h3>
                <p className="text-xs text-[#a799bd] mb-4">Expiram em 6 horas e funcionam 1 única vez</p>
                <div className="space-y-2.5">
                  {generatedKeys.map((k) => {
                    const createdAtTime = new Date(k.createdAt).getTime();
                    const nowTime = new Date().getTime();
                    const hoursElapsed = (nowTime - createdAtTime) / (1000 * 60 * 60);
                    const isExpired = hoursElapsed > EXPIRATION_HOURS;
                    const isUsed = k.used || isExpired;

                    return (
                      <div
                        key={k.id}
                        className="flex items-center justify-between rounded-xl border border-[#a547ff]/30 bg-[#160d28] p-3.5"
                      >
                        <div className="flex items-center gap-2">
                          <Key className="h-4 w-4 text-[#c89eff]" />
                          <div>
                            <span className="text-xs font-mono font-bold text-white tracking-wider block">
                              {k.keyCode}
                            </span>
                            <span className={`text-[10px] font-semibold ${isUsed ? 'text-red-400' : 'text-emerald-400'}`}>
                              {isExpired ? 'Expirado (> 6h)' : k.used ? 'Utilizado (Usado 1x)' : 'Disponível (Válido 6h)'}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(k.keyCode, k.id)}
                          className="flex h-8 items-center gap-1.5 rounded-lg border border-[#4c3762] bg-[#1d102e] px-3 text-[11px] font-semibold text-[#c89eff] hover:bg-[#281440]"
                        >
                          <Copy className="h-3.5 w-3.5" />
                          <span>{copiedKeyId === k.id ? 'Copiado!' : 'Copiar'}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Histórico de Pedidos */}
            <div className="alien-card rounded-[22px] p-6">
              <h2 className="text-[20px] font-bold text-white mb-1">Meus Pedidos</h2>
              <p className="text-xs text-[#a799bd] mb-6">Histórico de solicitações de recarga</p>

              {ordersLoading ? (
                <div className="flex justify-center py-10">
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#a547ff] border-t-transparent" />
                </div>
              ) : orders.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <ShoppingBag className="h-10 w-10 text-[#543b75] mb-3" />
                  <p className="text-sm font-medium text-white">Nenhum pedido encontrado</p>
                  <p className="text-xs text-[#a799bd] mt-1">Suas solicitações aparecerão aqui.</p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('credits')}
                    className="alien-btn-primary mt-5 h-10 px-5 text-xs font-semibold rounded-xl text-white"
                  >
                    Adicionar Créditos
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {orders.map((order) => {
                    const isPending = order.status === 'Pendente';
                    const isApproved = order.status === 'Aprovado';
                    const isRejected = order.status === 'Recusado';
                    return (
                      <div
                        key={order.id}
                        className="flex items-center justify-between rounded-xl border border-[#4c3762]/40 bg-[#120a1e] p-4"
                      >
                        <div>
                          <p className="text-sm font-semibold text-white">{order.title}</p>
                          <p className="text-[11px] text-[#a799bd] mt-0.5">
                            {new Date(order.createdAt).toLocaleString('pt-BR')}
                          </p>
                        </div>
                        <div className="text-right">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold border ${
                              isPending
                                ? 'bg-amber-950/40 border-amber-500/30 text-amber-300'
                                : isApproved
                                ? 'bg-[#1b2e1b] border-emerald-500/30 text-emerald-300'
                                : 'bg-red-950/40 border-red-500/30 text-red-300'
                            }`}
                          >
                            {isPending ? <Clock className="h-3 w-3" /> : isApproved ? <Check className="h-3 w-3" /> : <Ban className="h-3 w-3" />}
                            {order.status}
                          </span>
                          <p className="text-xs font-mono font-bold text-[#c89eff] mt-1">
                            +{order.amount} Créditos
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {currentUser && activeTab === 'credits' && (
          <div className="flex w-full flex-col gap-4">
            <div className="alien-card rounded-[22px] p-6 sm:p-7">
              <h2 className="text-[20px] font-bold text-white mb-1">Adicionar Créditos</h2>
              <p className="text-xs text-[#a799bd] mb-6">Solicite recarga de créditos (sujeito à aprovação do Dono)</p>

              {/* Informações PIX para Pagamento */}
              <div className="mb-6 rounded-2xl border border-[#a547ff]/40 bg-[#160b28] p-5">
                <h3 className="text-sm font-bold text-white mb-2">Dados para Pagamento (PIX)</h3>
                <div className="space-y-1.5 text-xs font-mono text-[#c89eff]">
                  <p><span className="text-[#a799bd]">Chave PIX:</span> 87981392924</p>
                  <p><span className="text-[#a799bd]">Nome:</span> Gustavo Costa Silva</p>
                </div>
                <p className="mt-3 text-[11px] text-[#a799bd] leading-relaxed">
                  Após realizar o pagamento, solicite abaixo. Os créditos serão debitados e adicionados à sua conta após análise e confirmação do Dono.
                </p>
              </div>

              {creditSuccess && (
                <div className="mb-5 rounded-xl border border-emerald-500/40 bg-emerald-950/40 p-3 text-xs text-emerald-200">
                  {creditSuccess}
                </div>
              )}

              <form onSubmit={handleAddCredits} className="space-y-5">
                <div className="grid grid-cols-3 gap-3">
                  {[50, 100, 250].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setCreditAmount(amt)}
                      className={`flex flex-col items-center justify-center rounded-xl border p-3.5 transition-all ${
                        creditAmount === amt
                          ? 'border-[#a547ff] bg-[#22103a] shadow-[0_0_16px_rgba(165,71,255,0.25)]'
                          : 'border-[#4c3762]/60 bg-[#130b20] hover:border-[#745598]'
                      }`}
                    >
                      <span className="text-lg font-bold font-mono text-white">{amt}</span>
                      <span className="text-[10px] font-medium text-[#a799bd] mt-0.5">Créditos</span>
                    </button>
                  ))}
                </div>

                <div>
                  <label className="block text-[11px] font-semibold tracking-wider text-[#a799bd] uppercase mb-2">
                    Quantidade Desejada
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10000"
                    value={creditAmount}
                    onChange={(e) => setCreditAmount(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#4c3762] bg-[#120a1e] px-4 py-3 text-sm text-white font-mono focus:border-[#a547ff] focus:outline-none focus:ring-1 focus:ring-[#a547ff]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={creditLoading}
                  className="alien-btn-primary flex h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-[14px] px-5 text-[15px] font-semibold tracking-wide whitespace-nowrap text-white disabled:opacity-50"
                >
                  {creditLoading ? (
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  ) : (
                    <>
                      <PlusCircle className="h-4 w-4" />
                      <span>Solicitar {creditAmount} Créditos</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        )}

        {currentUser && isOwnerUser && activeTab === 'admin' && (
          <div className="flex w-full flex-col gap-4">
            <div className="alien-card rounded-[22px] p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-[20px] font-bold text-white">Painel do Dono</h2>
                  <p className="text-xs text-[#a799bd]">Aprovar ou recusar solicitações de créditos</p>
                </div>
                <span className="rounded-full bg-[#a547ff]/20 px-3 py-1 text-[11px] font-bold text-[#d9aaff] border border-[#a547ff]/40">
                  MASTER ADMIN
                </span>
              </div>

              {adminLoading ? (
                <div className="flex justify-center py-10">
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#a547ff] border-t-transparent" />
                </div>
              ) : adminOrders.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <ShoppingBag className="h-10 w-10 text-[#543b75] mb-3" />
                  <p className="text-sm font-medium text-white">Nenhum pedido cadastrado</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {adminOrders.map((order) => {
                    const isPending = order.status === 'Pendente';
                    const isApproved = order.status === 'Aprovado';
                    const isRejected = order.status === 'Recusado';
                    return (
                      <div
                        key={order.id}
                        className="flex flex-col gap-3 rounded-xl border border-[#4c3762]/40 bg-[#120a1e] p-4"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="text-xs font-mono text-[#c89eff]">{order.userEmail || 'Usuário'}</p>
                            <p className="text-sm font-semibold text-white mt-1">{order.title}</p>
                            <p className="text-[11px] text-[#a799bd] mt-0.5">
                              {new Date(order.createdAt).toLocaleString('pt-BR')}
                            </p>
                          </div>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold border ${
                              isPending
                                ? 'bg-amber-950/40 border-amber-500/30 text-amber-300'
                                : isApproved
                                ? 'bg-[#1b2e1b] border-emerald-500/30 text-emerald-300'
                                : 'bg-red-950/40 border-red-500/30 text-red-300'
                            }`}
                          >
                            {isPending ? <Clock className="h-3 w-3" /> : isApproved ? <Check className="h-3 w-3" /> : <Ban className="h-3 w-3" />}
                            {order.status}
                          </span>
                        </div>

                        {isPending && (
                          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#4c3762]/30">
                            <button
                              type="button"
                              onClick={() => handleRejectOrder(order.id)}
                              className="alien-btn-secondary flex h-9 items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-red-300 border-red-500/40 hover:bg-red-950/40"
                            >
                              <Ban className="h-3.5 w-3.5" />
                              <span>Recusar</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleApproveOrder(order.id, order.uid, order.amount)}
                              className="alien-btn-primary flex h-9 items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-white"
                            >
                              <CheckCheck className="h-4 w-4" />
                              <span>Aprovar</span>
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Rodapé com Ícone e Link do WhatsApp */}
      <footer className="relative z-10 flex flex-col items-center gap-2 pt-4 text-center text-xs text-[#735d8e]">
        <a
          href={WHATSAPP_SUPPORT_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-950/20 px-4 py-2 text-emerald-300 transition-all hover:bg-emerald-950/40 hover:border-emerald-500/60"
        >
          <MessageCircle className="h-4 w-4 text-emerald-400" />
          <span className="font-medium">Suporte WhatsApp</span>
        </a>
        <span>Protegido pelo Banco de Dados em Nuvem Alien Tool · Seguro e Criptografado</span>
      </footer>

      {/* Modal de Autenticação / Minha Conta */}
      {activeModal === 'auth' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#030207]/85 px-4 py-6 backdrop-blur-md"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="alien-card relative w-full max-w-[420px] rounded-[24px] p-6 sm:p-8 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            {/* Botão Fechar */}
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              aria-label="Fechar modal"
              className="absolute right-5 top-5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#a799bd] transition-colors hover:bg-white/5 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Cabeçalho do Modal */}
            <div className="flex flex-col items-center text-center">
              <div className="relative mb-4 h-16 w-16 overflow-hidden rounded-full border border-[#a547ff]/40 shadow-[0_0_16px_rgba(165,71,255,0.35)]">
                <img
                  src="/assets/alien-logo.png"
                  alt="Alien Tool"
                  className="h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <h2
                id="auth-modal-title"
                className="alien-title-gradient font-[var(--font-display)] text-[22px] font-bold tracking-wider uppercase"
              >
                {authMode === 'signin' ? 'Minha Conta' : 'Criar Conta'}
              </h2>
              <p className="mt-1.5 text-xs text-[#a799bd]">
                {authMode === 'signin'
                  ? 'Entre com seu e-mail e senha'
                  : 'Cadastre uma nova conta com e-mail e senha'}
              </p>
            </div>

            {/* Abas */}
            <div className="mt-6 flex rounded-xl bg-[#130b20] p-1 border border-[#4c3762]/50">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('signin');
                  setAuthError(null);
                }}
                className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-all ${
                  authMode === 'signin'
                    ? 'bg-[#a547ff] text-white shadow-md'
                    : 'text-[#a799bd] hover:text-white'
                }`}
              >
                Entrar
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('signup');
                  setAuthError(null);
                }}
                className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-all ${
                  authMode === 'signup'
                    ? 'bg-[#a547ff] text-white shadow-md'
                    : 'text-[#a799bd] hover:text-white'
                }`}
              >
                Cadastrar
              </button>
            </div>

            {/* Formulário */}
            <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
              {authMode === 'signup' && (
                <div>
                  <label className="block text-[11px] font-semibold tracking-wider text-[#a799bd] uppercase">
                    Nome de Usuário
                  </label>
                  <input
                    type="text"
                    required
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    placeholder="seu usuário"
                    className="mt-1.5 w-full rounded-xl border border-[#4c3762] bg-[#120a1e] px-4 py-3 text-sm text-white placeholder-[#6d5588] focus:border-[#a547ff] focus:outline-none focus:ring-1 focus:ring-[#a547ff]"
                  />
                </div>
              )}

              <div>
                <label className="block text-[11px] font-semibold tracking-wider text-[#a799bd] uppercase">
                  E-mail
                </label>
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="seu@email.com"
                  className="mt-1.5 w-full rounded-xl border border-[#4c3762] bg-[#120a1e] px-4 py-3 text-sm text-white placeholder-[#6d5588] focus:border-[#a547ff] focus:outline-none focus:ring-1 focus:ring-[#a547ff]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold tracking-wider text-[#a799bd] uppercase">
                  Senha
                </label>
                <input
                  type="password"
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="••••••••"
                  className="mt-1.5 w-full rounded-xl border border-[#4c3762] bg-[#120a1e] px-4 py-3 text-sm text-white placeholder-[#6d5588] focus:border-[#a547ff] focus:outline-none focus:ring-1 focus:ring-[#a547ff]"
                />
              </div>

              {authError && (
                <div className="rounded-xl border border-red-500/30 bg-red-950/30 p-3 text-xs text-red-200">
                  {authError}
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="alien-btn-primary mt-2 flex h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-[14px] px-5 text-[15px] font-semibold tracking-wide whitespace-nowrap text-white disabled:opacity-50"
              >
                {authLoading ? (
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : (
                  <>
                    <Key className="h-4 w-4" />
                    <span>{authMode === 'signin' ? 'Entrar' : 'Criar Conta'}</span>
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-[12px] text-[#8d6cb4] leading-relaxed">
                {authMode === 'signin'
                  ? "Acesse com seu e-mail e senha cadastrados."
                  : "Cadastre-se com seu e-mail e senha para sincronizar sua chave de ativação."}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Download do Alien KG */}
      {activeModal === 'download' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="download-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#030207]/85 px-5 backdrop-blur-md"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="alien-card relative w-full max-w-[420px] rounded-[24px] p-6 sm:p-8 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] border border-[#a547ff]/45 bg-[#2a1348] text-[#e0bdff]">
                  <Download className="h-5 w-5" />
                </span>
                <div>
                  <h3
                    id="download-modal-title"
                    className="text-[18px] font-semibold text-white"
                  >
                    Baixar e instalar o Alien KG
                  </h3>
                  <p className="text-[11px] text-[#a799bd]">
                    Introduza seu código de licença (Válido por 6h, uso único).
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                aria-label="Fechar modal"
                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#a799bd] transition-colors hover:bg-white/5 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleVerifyAndDownload} className="mt-6 space-y-4">
              <div>
                <label className="block text-[11px] font-semibold tracking-wider text-[#a799bd] uppercase mb-1.5">
                  Licença (Ex: XXXXX-XXXX-XXXX-XXXX)
                </label>
                <input
                  type="text"
                  required
                  value={licenseInput}
                  onChange={(e) => setLicenseInput(e.target.value)}
                  placeholder="XXXXX-XXXX-XXXX-XXXX"
                  className="w-full rounded-xl border border-[#4c3762] bg-[#120a1e] px-4 py-3 text-sm text-white font-mono uppercase tracking-widest placeholder-[#6d5588] focus:border-[#a547ff] focus:outline-none focus:ring-1 focus:ring-[#a547ff]"
                />
              </div>

              {downloadError && (
                <div className="rounded-xl border border-red-500/30 bg-red-950/40 p-3 text-xs text-red-200">
                  {downloadError}
                </div>
              )}

              <button
                type="submit"
                className="alien-btn-primary flex h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-[14px] px-5 text-[15px] font-semibold tracking-wide whitespace-nowrap text-white"
              >
                <Download className="h-4 w-4" />
                <span>Descargar Alien KG</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
