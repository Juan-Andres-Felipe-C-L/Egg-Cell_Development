import { useCallback, useEffect, useRef, useState } from "react";
import AuthCard from "./components/AuthCard.jsx";
import ChatbotMockup from "./views/ChatbotMockup.jsx";
import FeedingMockup from "./views/FeedingMockup.jsx";
import ForgotView from "./views/ForgotView.jsx";
import FichaTecnicaMockup from "./views/FichaTecnicaMockup.jsx";
import InventoryMockup from "./views/InventoryMockup.jsx";
import LoginView from "./views/LoginView.jsx";
import LotesMockup from "./views/LotesMockup.jsx";
import RegisterView from "./views/RegisterView.jsx";
import StaffView from "./views/StaffView.jsx";
import { cerrarSesionEggCell, obtenerTokenEggCell, validarSesionEggCell } from "./services/eggCellAuth.js";

const TRANSITION_MS = 1100;
const LOGIN_PATH = "/login";
const PROTOTYPE_PATHS = [
  "/prototipo-alimentacion",
  "/prototipo-inventario",
  "/prototipo-lotes",
  "/prototipo-detalle-lote",
  "/prototipo-chatbot",
];

const VIEWS = {
  login: {
    theme: "light",
    title: "Acceso seguro de administrador",
    subtitle: "Ingresa tus credenciales para gestionar los módulos de la granja.",
    loading: "Cargando panel seguro",
  },
  register: {
    theme: "light",
    title: "Solicitar acceso",
    subtitle: "Solicita una cuenta para gestionar los módulos de la granja.",
    loading: "Preparando solicitud",
  },
  forgot: {
    theme: "light",
    title: "Recuperar acceso",
    subtitle: "Escribe el correo de tu cuenta para solicitar la recuperación.",
    loading: "Preparando recuperación",
  },
  staff: {
    theme: "dark",
    title: "Acceso restringido",
    subtitle: "Solo para administradores y propietarios. Verifica tu identidad y código de acceso para continuar.",
    loading: "Protegiendo la conexión",
  },
};

function canonicalizeLocation() {
  const path = window.location.pathname;
  const isLoginPath = path === LOGIN_PATH;
  const isPrototypePath = PROTOTYPE_PATHS.includes(path);
  let hasToken = false;
  if (window.localStorage.getItem("eggcell.jwt") !== null) {
    hasToken = true;
  } else if (window.sessionStorage.getItem("eggcell.jwt") !== null) {
    hasToken = true;
  }
  let destination = LOGIN_PATH;
  if (isLoginPath) {
    destination = path;
  }
  if (isPrototypePath) {
    if (hasToken) {
      destination = path;
    }
  }

  if (window.location.pathname !== destination) {
    window.history.replaceState(null, "", destination);
    return;
  }
  if (window.location.search.length > 0) {
    window.history.replaceState(null, "", destination);
    return;
  }
  if (window.location.hash.length > 0) {
    window.history.replaceState(null, "", destination);
  }
}

canonicalizeLocation();

function prototypeForPath(path) {
  if (path === "/prototipo-inventario") return { label: "Inventario", view: <InventoryMockup /> };
  if (path === "/prototipo-chatbot") return { label: "Chat IA", view: <ChatbotMockup /> };
  if (path === "/prototipo-detalle-lote") return { label: "Ficha técnica", view: <FichaTecnicaMockup /> };
  if (path === "/prototipo-lotes") return { label: "Lotes", view: <LotesMockup /> };
  return { label: "Alimentación", view: <FeedingMockup /> };
}

export default function App() {
  const [session, setSession] = useState(null);
  const [view, setView] = useState("login");
  const [target, setTarget] = useState("login");
  const [checking, setChecking] = useState(true);
  const [opening, setOpening] = useState(false);
  const [loadingLabel, setLoadingLabel] = useState(
    obtenerTokenEggCell()
      ? `Cargando ${prototypeForPath(window.location.pathname).label}`
      : VIEWS.login.loading,
  );
  const timer = useRef(null);

  useEffect(() => {
    if (obtenerTokenEggCell() === null) {
      timer.current = window.setTimeout(() => setChecking(false), TRANSITION_MS);
      return () => window.clearTimeout(timer.current);
    }

    setLoadingLabel(`Cargando ${prototypeForPath(window.location.pathname).label}`);
    let active = true;
    validarSesionEggCell()
      .then((user) => {
        if (active) setSession(user);
      })
      .catch(() => {
        cerrarSesionEggCell();
        if (active) {
          setSession(null);
          if (window.location.pathname !== LOGIN_PATH) {
            window.history.replaceState(null, "", LOGIN_PATH);
          }
        }
      })
      .finally(() => {
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const navigate = useCallback((next) => {
    window.clearTimeout(timer.current);
    setTarget(next);
    setLoadingLabel(VIEWS[next].loading);
    setChecking(true);
    timer.current = window.setTimeout(() => {
      setView(next);
      setChecking(false);
      window.scrollTo({ top: 0 });
    }, TRANSITION_MS);
  }, []);

  const handleAuthenticated = useCallback((user) => {
    window.clearTimeout(timer.current);
    const role = user?.rol === "PROPIETARIO" ? "Propietario" : "administrador";
    setLoadingLabel(`Abriendo sesión de ${role}`);
    setOpening(true);
    timer.current = window.setTimeout(() => {
      setSession(user);
      setOpening(false);
    }, 900);
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const shouldShowLoading = checking ? true : opening;
  if (shouldShowLoading) {
    const activeView = VIEWS[target];
    return (
      <AuthCard
        loading
        loadingLabel={loadingLabel}
        viewKey={target}
        theme={activeView.theme}
        title={activeView.title}
        subtitle={activeView.subtitle}
      />
    );
  }

  if (session === null) {
    const activeView = VIEWS[view];
    return (
      <AuthCard
        loading={false}
        viewKey={view}
        theme={activeView.theme}
        title={activeView.title}
        subtitle={activeView.subtitle}
      >
        {view === "login" ? (
          <LoginView onNavigate={navigate} onAuthenticated={handleAuthenticated} />
        ) : null}
        {view === "register" ? <RegisterView onNavigate={navigate} /> : null}
        {view === "forgot" ? <ForgotView onNavigate={navigate} /> : null}
        {view === "staff" ? (
          <StaffView onNavigate={navigate} onAuthenticated={handleAuthenticated} />
        ) : null}
      </AuthCard>
    );
  }

  return prototypeForPath(window.location.pathname).view;
}
