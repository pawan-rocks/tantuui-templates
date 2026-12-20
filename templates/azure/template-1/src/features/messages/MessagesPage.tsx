"use client";
import { Header } from "@/shared/layout/Header";
import { ResponsiveDrawer } from "@/shared/components/ResponsiveDrawer";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { MessagesProvider, useMessages } from "./MessagesContext";
import { ChannelList } from "./components/ChannelList";
import { ChatHeader } from "./components/ChatHeader";
import { MessageList } from "./components/MessageList";
import { MessageComposer } from "./components/MessageComposer";
import { ChannelInfo } from "./components/ChannelInfo";
import { InboxView, StarredView } from "./components/MessageViews";
import { MessageDrawers } from "./components/MessageDrawers";

function Chat() {
  const { view, active, send } = useMessages();
  return (
    <section aria-label="Conversation" className="tui-flex tui-flex-col tui-h-full tui-min-w-0 tui-bg-white tui-rounded-xl tui-border-1 tui-border-coal-200 tui-overflow-hidden">
      <ChatHeader />
      <div className="tui-flex-1 tui-overflow-y-auto">
        {view === "inbox" ? <InboxView /> : view === "starred" ? <StarredView /> : <MessageList />}
      </div>
      {view === "conversation" && active && (
        <div className="tui-p-3 tui-border-t-1 tui-border-coal-100">
          <MessageComposer
            key={active.id}
            placeholder={`Message ${active.kind === "channel" ? `#${active.name}` : active.name}…`}
            onSend={(text, files) => send(active.id, text, files)}
          />
        </div>
      )}
    </section>
  );
}

function Layout() {
  const { mobilePane, infoOpen, setInfoOpen, view, notice } = useMessages();
  const wide = useMediaQuery("(min-width: 1280px)", true);
  const showInfo = infoOpen && view === "conversation";
  return (
    <>
      <main
        className="tui-flex tui-gap-4 tui-p-4 md:tui-px-6"
        // Fill the viewport under the header; the columns scroll on their own
        style={{ height: "calc(100dvh - var(--app-header-h))" }}
      >
        {/* Phones show one pane at a time; md and up show the list beside the chat */}
        <div className={`${mobilePane === "list" ? "tui-flex" : "tui-hidden"} md:tui-flex tui-flex-col tui-w-full md:tui-w-64 tui-shrink-0 tui-min-h-0`}>
          <ChannelList />
        </div>
        <div className={`${mobilePane === "chat" ? "tui-flex" : "tui-hidden"} md:tui-flex tui-flex-col tui-flex-1 tui-min-w-0 tui-min-h-0`}>
          <Chat />
        </div>
        {wide && showInfo && (
          <aside aria-label="Channel info" className="tui-w-72 tui-shrink-0 tui-overflow-y-auto tui-p-4 tui-bg-white tui-rounded-xl tui-border-1 tui-border-coal-200">
            <ChannelInfo onClose={() => setInfoOpen(false)} />
          </aside>
        )}
      </main>
      {/* Below xl the info panel opens as a drawer */}
      {!wide && (
        <ResponsiveDrawer isOpen={showInfo} onClose={() => setInfoOpen(false)} title="Details" width="380px">
          <ChannelInfo onClose={() => setInfoOpen(false)} />
        </ResponsiveDrawer>
      )}
      <MessageDrawers />
      <p className="tui-sr-only" aria-live="polite">{notice}</p>
    </>
  );
}

export function MessagesPage() {
  return (
    <MessagesProvider>
      <Header title="Messages" subtitle="Conversations with your team" searchPlaceholder="Search messages" />
      <Layout />
    </MessagesProvider>
  );
}
