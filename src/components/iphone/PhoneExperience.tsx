import { useIncomingBanner } from "@/components/iphone/useIncomingBanner";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Layers, Lock, SquarePen } from "lucide-react";
import { DiscordApp } from "@/components/apps/DiscordApp";
import { FilesApp } from "@/components/apps/FilesApp";
import { NotesApp } from "@/components/apps/NotesApp";
import { PhotosApp } from "@/components/apps/PhotosApp";
import { WhatsAppApp } from "@/components/apps/WhatsAppApp";
import { SettingsApp } from "@/components/apps/system/SettingsApp";
import { ClockApp } from "@/components/apps/system/ClockApp";
import { CalendarApp } from "@/components/apps/system/CalendarApp";
import { WeatherApp } from "@/components/apps/system/WeatherApp";
import { MapsApp } from "@/components/apps/system/MapsApp";
import { CalculatorApp } from "@/components/apps/system/CalculatorApp";
import { CameraApp } from "@/components/apps/system/CameraApp";
import { MailApp } from "@/components/apps/system/MailApp";
import { AppStoreApp } from "@/components/apps/system/AppStoreApp";
import { PhoneApp } from "@/components/apps/system/PhoneApp";
import { SafariApp } from "@/components/apps/system/SafariApp";
import { MessagesApp } from "@/components/apps/system/MessagesApp";
import { MusicApp } from "@/components/apps/system/MusicApp";
import { YAT_APPS, isYat } from "@/components/apps/yat";
import { SearchApp } from "@/components/apps/system/SearchApp";
import { prefersReducedMotion } from "@/lib/phoneSettings";
import { AppSwitcher } from "@/components/iphone/AppSwitcher";
import { FinalRevealModal } from "@/components/iphone/FinalRevealModal";
import { HomeScreen } from "@/components/iphone/HomeScreen";
import { IphoneFrame } from "@/components/iphone/IphoneFrame";
import { LockScreen } from "@/components/iphone/LockScreen";
import { FINAL_NOTE, NOTES_DATA, PHOTOS_DATA } from "@/data/serbData";
import { useRiyadhClock } from "@/lib/riyadhClock";
import type { AppId, PhoneLaunchTarget } from "@/types/iphone";

import { NotificationBanner } from "@/components/iphone/NotificationBanner";
import { LamaCall } from "@/components/story/LamaCall";
import { EndCard } from "@/components/story/EndCard";
import { TOUR_PHOTOS } from "@/components/story/FileStory";
import { useStoryNudge } from "@/components/story/useStoryNudge";
import { startLamaCall, useWhatsAppSession } from "@/lib/whatsappSession";
import { getStory, isStoryRunning, setStory, useStory } from "@/lib/story";
import { runPhoneBack } from "@/lib/phoneBack";
import { phoneMotion } from "@/lib/phoneMotion";
import { LOCKED_FILE, resetFileExperience, type FileLink } from "@/lib/fileExperience";
/**
 * TEMPORARY, for choosing between the trials: a Vercel preview, or `?try=1`, opens the phone
 * as if the story is finished. Remove before this reaches the students' link.
 */
const isTrialLink = () =>
  window.location.hostname.endsWith("-s07-78f0.vercel.app") ||
  new URLSearchParams(window.location.search).has("try");
let lastLaunchRect: DOMRect | null = null;
export function SerbPhoneExperience({ discordDestination }: { discordDestination?: FileLink }) {
  const navigate = useNavigate();
  const story = useStory();
  const { callPhase } = useWhatsAppSession();
  // iOS Safari only applies :active press states once the page listens for touches.
  useEffect(() => {
    const noop = () => {};
    document.addEventListener("touchstart", noop, { passive: true });
    return () => document.removeEventListener("touchstart", noop);
  }, []);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("reset") === "1") {
      resetFileExperience();
      window.history.replaceState(
        window.history.state,
        "",
        window.location.pathname + window.location.hash,
      );
    }
    if (discordDestination) {
      setIsLocked(false);
      setShowSwitcher(false);
      setActiveApp("discord");
    } else if (activeApp === "discord") {
      cancelAppMotion();
      setActiveApp(null);
      setShowSwitcher(false);
    }
    // Not keyed on activeApp: openDiscord sets it before the URL changes.
  }, [discordDestination?.server, discordDestination?.channel]);
  const { timeStr, gregorianDate, hijriDate } = useRiyadhClock();
  const [isLocked, setIsLocked] = useState(!discordDestination);
  const [screenOff, setScreenOff] = useState(false);
  const [activeApp, setActiveApp] = useState<AppId | null>(discordDestination ? "discord" : null);
  // Leaving Discord by any path (home, lock, another app, closed card) leaves its URL too.
  useEffect(() => {
    if (activeApp !== "discord" && discordDestination) void navigate({ to: "/", replace: true });
    // Not keyed on the URL: on Forward it changes before activeApp does.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeApp]);
  const [cardOpen, setCardOpen] = useState(false);
  const [returnToFile, setReturnToFile] = useState(false);
  // Someone who finished before lands on the card, with «العب من جديد» on it.
  useEffect(() => {
    if (isTrialLink()) {
      setStory({ step: "done" });
      setIsLocked(false);
    } else if (getStory().step === "done") setCardOpen(true);
    // The photos inside the file must not wait for a weak connection later.
    for (const { src } of TOUR_PHOTOS) new Image().src = src;
  }, []);
  // Lama calls while the file is opening. Until the call ends it has not happened, so a
  // reload in the middle rings again.
  useEffect(() => {
    if (isLocked || story.step !== "call") return;
    const timer = setTimeout(startLamaCall, 1400);
    return () => clearTimeout(timer);
  }, [isLocked, story.step]);
  const [showSwitcher, setShowSwitcher] = useState(false);
  const [recentApps, setRecentApps] = useState<AppId[]>([]);
  const [visitedApps, setVisitedApps] = useState<AppId[]>([]);
  const [discordChannelId, setDiscordChannelId] = useState<string | undefined>(undefined);
  const [whatsappChatId, setWhatsappChatId] = useState<string | undefined>(undefined);
  const [photoIndex, setPhotoIndex] = useState<number | undefined>(undefined);
  const [noteTitle, setNoteTitle] = useState<string | undefined>(undefined);
  const [filesOpenLocked, setFilesOpenLocked] = useState(false);
  const [focus, setFocus] = useState<string | undefined>(undefined);
  /** Bumped on every launch so a re-launch with a new focus remounts the app at that item. */
  const [launchKey, setLaunchKey] = useState(0);
  const [jumpToPinned, setJumpToPinned] = useState(false);
  const [revealOpen, setRevealOpen] = useState(false);
  const [autoRevealed, setAutoRevealed] = useState(false);
  const appLayer = useRef<HTMLDivElement>(null);
  const closing = useRef(false);
  const appAnimation = useRef<Animation | null>(null);
  const motionVersion = useRef(0);
  const cancelAppMotion = useCallback(() => {
    motionVersion.current += 1;
    appAnimation.current?.cancel();
    appAnimation.current = null;
    closing.current = false;
  }, []);
  const originTransform = useCallback(() => {
    const bounds = appLayer.current?.getBoundingClientRect();
    if (!bounds || !lastLaunchRect) return "scale(0.85)";
    const scale = bounds.width / (appLayer.current?.clientWidth || bounds.width);
    return `translate(${(lastLaunchRect.x + lastLaunchRect.width / 2 - bounds.x - bounds.width / 2) / scale}px, ${(lastLaunchRect.y + lastLaunchRect.height / 2 - bounds.y - bounds.height / 2) / scale}px) scale(${lastLaunchRect.width / bounds.width}, ${lastLaunchRect.height / bounds.height})`;
  }, []);
  useEffect(() => {
    if (!activeApp || !appLayer.current || !appLayer.current.animate) return;
    cancelAppMotion();
    const reduced = prefersReducedMotion();
    const motion = phoneMotion(originTransform(), false, reduced);
    appAnimation.current = appLayer.current.animate(motion.frames, motion.options);
    return cancelAppMotion;
  }, [activeApp, originTransform, cancelAppMotion]);

  const openDiscord = useCallback(
    (link: FileLink) => {
      cancelAppMotion();
      setIsLocked(false);
      setShowSwitcher(false);
      setActiveApp("discord");
      setRecentApps((prev) =>
        (["discord", ...prev.filter((id) => id !== "discord")] as AppId[]).slice(0, 5),
      );
      setVisitedApps((prev) => (prev.includes("discord") ? prev : [...prev, "discord" as const]));
      void navigate({ to: "/discord/$server/$channel", params: link });
    },
    [navigate, cancelAppMotion],
  );

  const openApp = useCallback(
    (target: PhoneLaunchTarget) => {
      if (target.appId === "card") {
        setCardOpen(true);
        return;
      }
      cancelAppMotion();
      setReturnToFile(false);
      if (target.appId === "discord") {
        openDiscord({
          server: target.discordServerId ?? "holberton",
          channel: target.discordChannelId ?? "announcements",
        });
        return;
      }
      setFocus(target.focus);
      setLaunchKey((k) => k + 1);
      setJumpToPinned(target.whatsappPinned === true);
      setFilesOpenLocked(target.filesOpenLocked === true);
      setIsLocked(false);
      setShowSwitcher(false);
      if (target.discordChannelId !== undefined) setDiscordChannelId(target.discordChannelId);
      if (target.whatsappChatId !== undefined) setWhatsappChatId(target.whatsappChatId);
      else if (target.appId === "whatsapp") setWhatsappChatId(undefined);
      if (target.photoIndex !== undefined) setPhotoIndex(target.photoIndex);
      else if (target.appId === "photos") setPhotoIndex(undefined);
      if (target.noteTitle !== undefined) setNoteTitle(target.noteTitle);
      else if (target.appId === "notes") setNoteTitle(undefined);
      setActiveApp(target.appId);
      if (target.appId !== "search")
        setRecentApps((prev) =>
          [target.appId, ...prev.filter((id) => id !== target.appId)].slice(0, 5),
        );
      setVisitedApps((prev) => (prev.includes(target.appId) ? prev : [...prev, target.appId]));
    },
    [openDiscord, cancelAppMotion],
  );

  const openPhoto = useCallback(
    (index: number) => openApp({ appId: "photos", photoIndex: index }),
    [openApp],
  );

  const openNote = useCallback(
    (title: string) => openApp({ appId: "notes", noteTitle: title }),
    [openApp],
  );
  void openPhoto;
  void openNote;

  const handleUnlock = useCallback(
    (target?: PhoneLaunchTarget) => {
      if (target) {
        openApp(target);
      } else if (isStoryRunning(getStory().step)) {
        openApp({ appId: "files", filesOpenLocked: true });
      } else {
        setIsLocked(false);
      }
    },
    [openApp],
  );

  const handleSwipeHome = useCallback(() => {
    if (isLocked) {
      setIsLocked(false);
      return;
    }
    if (showSwitcher) {
      setShowSwitcher(false);
      return;
    }
    if (activeApp) {
      if (closing.current) return;
      appAnimation.current?.cancel();
      closing.current = true;
      const version = ++motionVersion.current;
      const finish = () => {
        if (version !== motionVersion.current) return;
        setActiveApp(null);
        closing.current = false;
      };
      if (appLayer.current?.animate) {
        const reduced = prefersReducedMotion();
        const motion = phoneMotion(originTransform(), true, reduced);
        const animation = appLayer.current.animate(motion.frames, {
          ...motion.options,
          fill: "forwards",
        });
        appAnimation.current = animation;
        void animation.finished.then(finish, finish);
      } else finish();
      if (FINAL_NOTE && !autoRevealed && visitedApps.length >= 3) {
        setAutoRevealed(true);
        setTimeout(() => setRevealOpen(true), 450);
      }
    }
  }, [isLocked, showSwitcher, activeApp, autoRevealed, visitedApps.length, originTransform]);

  // The call can end while another app is open; the choice after it lives in the file.
  useEffect(() => {
    if (!isLocked && story.step === "choice" && activeApp !== "files")
      openApp({ appId: "files", filesOpenLocked: true });
    // Only when the call ends: the visitor may still leave the file afterwards.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [story.step]);
  const showCard = !isLocked && (story.step === "card" || cardOpen);
  const closeCard = () => {
    setCardOpen(false);
    if (getStory().step === "card") {
      setStory({ step: "done" });
      cancelAppMotion();
      setActiveApp(null);
    }
  };
  const replay = () => {
    resetFileExperience();
    // They open after the story, so the switcher must not offer them during a new one.
    setRecentApps((prev) => prev.filter((id) => !isYat(id)));
    setCardOpen(false);
    cancelAppMotion();
    setShowSwitcher(false);
    setActiveApp(null);
    setIsLocked(true);
  };
  const nudge = useStoryNudge({
    isLocked,
    activeApp,
    paused: showCard || showSwitcher || screenOff,
  });

  const incoming = useIncomingBanner(!isLocked && !showCard && callPhase === "idle");

  // The browser's back button closes one screen and never leaves the phone. Our history
  // entry carries a flag; landing on any other entry means back was pressed.
  const goBack = () => {
    if (callPhase !== "idle") return;
    if (showCard) closeCard();
    else if (!isLocked && !runPhoneBack()) handleSwipeHome();
  };
  const latestBack = useRef(goBack);
  latestBack.current = goBack;
  useEffect(() => {
    if (isLocked) return;
    const guard = () => {
      if (!window.history.state?.serbBack)
        window.history.pushState({ ...window.history.state, serbBack: true }, "");
    };
    guard();
    const onPop = (event: PopStateEvent) => {
      if (event.state?.serbBack) return;
      latestBack.current();
      guard();
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [isLocked]);

  const renderActiveApp = () => {
    switch (activeApp) {
      case "discord":
        return (
          <DiscordApp
            serverId={discordDestination?.server ?? "holberton"}
            channelId={discordDestination?.channel ?? discordChannelId ?? "announcements"}
            onSelectRoute={openDiscord}
            onOpenLockedFile={() => openApp({ appId: "files", filesOpenLocked: true })}
          />
        );
      case "whatsapp":
        return (
          <WhatsAppApp
            initialChatId={whatsappChatId}
            initialPinned={jumpToPinned}
            onOpenApp={openApp}
            onReturn={
              returnToFile ? () => openApp({ appId: "files", filesOpenLocked: true }) : undefined
            }
          />
        );
      case "photos":
        return (
          <PhotosApp
            photos={PHOTOS_DATA}
            initialPhotoIndex={photoIndex}
            focus={focus}
            onOpenApp={openApp}
          />
        );
      case "notes":
        return <NotesApp notes={NOTES_DATA} initialNoteTitle={noteTitle} />;
      case "settings":
        return <SettingsApp key={launchKey} focus={focus} onOpenApp={openApp} />;
      case "clock":
        return <ClockApp focus={focus} onOpenApp={openApp} />;
      case "calendar":
        return <CalendarApp key={launchKey} focus={focus} onOpenApp={openApp} />;
      case "weather":
        return <WeatherApp focus={focus} onOpenApp={openApp} />;
      case "maps":
        return <MapsApp key={launchKey} focus={focus} onOpenApp={openApp} />;
      case "calculator":
        return <CalculatorApp focus={focus} onOpenApp={openApp} />;
      case "camera":
        return <CameraApp focus={focus} onOpenApp={openApp} />;
      case "mail":
        return <MailApp key={launchKey} focus={focus} onOpenApp={openApp} />;
      case "store":
        return <AppStoreApp focus={focus} onOpenApp={openApp} />;
      case "phone":
        return <PhoneApp key={launchKey} focus={focus} onOpenApp={openApp} />;
      case "safari":
        return <SafariApp key={launchKey} focus={focus} onOpenApp={openApp} />;
      case "messages":
        return <MessagesApp focus={focus} onOpenApp={openApp} />;
      case "music":
        return <MusicApp focus={focus} onOpenApp={openApp} />;
      case "search":
        return <SearchApp focus={focus} onOpenApp={openApp} />;
      case "yat-tear":
      case "yat-zine":
      case "yat-scene": {
        const YatApp = YAT_APPS[activeApp];
        return <YatApp />;
      }
      case "files":
        return (
          <FilesApp
            key={launchKey}
            initialFolder={focus}
            initialOpen={filesOpenLocked}
            onOpenHint={(chat) => {
              openApp({ appId: "whatsapp", whatsappChatId: chat });
              setReturnToFile(true);
            }}
          />
        );
      default:
        return null;
    }
  };

  return (
    <main
      data-phone-stage
      className="phone-stage serb-stage-bg relative flex w-full flex-col items-center justify-center overflow-hidden"
    >
      <IphoneFrame
        lockBackground={<HomeScreen onOpenApp={openApp} />}
        timeStr={timeStr}
        isLocked={isLocked}
        hasOpenApp={Boolean(activeApp) && !showSwitcher}
        onSwipeHome={handleSwipeHome}
        onOpenSwitcher={() => {
          if (!isLocked) setShowSwitcher((s) => !s);
        }}
        screenOff={screenOff}
        onWake={() => setScreenOff(false)}
        onToggleLock={() => {
          // Side button, like an iPhone: a press turns the screen off and locks it;
          // the next press (or a tap) wakes it on the lock screen.
          if (screenOff) {
            setScreenOff(false);
            return;
          }
          setShowSwitcher(false);
          setActiveApp(null);
          setIsLocked(true);
          setScreenOff(true);
        }}
        onTapIsland={() => {
          if (!isLocked && activeApp) handleSwipeHome();
        }}
      >
        {isLocked ? (
          <LockScreen
            timeStr={timeStr}
            gregorianDate={gregorianDate}
            hijriDate={hijriDate}
            onUnlock={handleUnlock}
            nudge={nudge.lockNudge}
          />
        ) : showSwitcher ? (
          <AppSwitcher
            recentApps={recentApps}
            onSelectApp={(appId) => openApp({ appId })}
            onDismissApp={(appId) => {
              setRecentApps((prev) => prev.filter((id) => id !== appId));
              if (appId === activeApp) setActiveApp(null);
            }}
            onClose={() => setShowSwitcher(false)}
            onHome={() => {
              cancelAppMotion();
              setShowSwitcher(false);
              setActiveApp(null);
            }}
          />
        ) : (
          <>
            <HomeScreen
              onOpenApp={openApp}
              onLaunchOrigin={(element) => {
                lastLaunchRect = element.getBoundingClientRect();
              }}
              visitedApps={visitedApps}
            />
            {activeApp && (
              <div key={activeApp} ref={appLayer} className="app-motion-layer">
                {renderActiveApp()}
              </div>
            )}
          </>
        )}
        <NotificationBanner
          notification={incoming.shown ?? nudge.shown}
          onDismiss={incoming.shown ? incoming.dismiss : nudge.dismiss}
          onTap={({ target }) => {
            incoming.dismiss();
            nudge.dismiss();
            openApp(target);
          }}
        />
        {showCard && <EndCard onClose={closeCard} onReplay={replay} />}
        <LamaCall />
      </IphoneFrame>

      <div className="mt-3 hidden h-7 items-center justify-center gap-5 text-foreground/45 min-[600px]:flex">
        <Button
          variant="ios"
          size="unstyled"
          aria-label={isLocked ? "فتح الشاشة" : "شاشة القفل"}
          title={isLocked ? "فتح الشاشة" : "شاشة القفل"}
          onClick={() => {
            setScreenOff(false);
            setShowSwitcher(false);
            setActiveApp(null);
            setIsLocked((locked) => !locked);
          }}
          className="h-7 w-7 rounded-full hover:text-foreground"
        >
          <Lock className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant="ios"
          size="unstyled"
          aria-label="مبدل التطبيقات"
          title="مبدل التطبيقات"
          onClick={() => {
            setScreenOff(false);
            if (isLocked) setIsLocked(false);
            setShowSwitcher((shown) => !shown);
          }}
          className="h-7 w-7 rounded-full hover:text-foreground"
        >
          <Layers className="h-3.5 w-3.5" />
        </Button>
        {FINAL_NOTE && (
          <Button
            variant="ios"
            size="unstyled"
            aria-label="الملاحظة الأخيرة"
            title="الملاحظة الأخيرة"
            onClick={() => setRevealOpen(true)}
            className="h-7 w-7 rounded-full hover:text-foreground"
          >
            <SquarePen className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>

      <FinalRevealModal open={revealOpen} onClose={() => setRevealOpen(false)} />
    </main>
  );
}
