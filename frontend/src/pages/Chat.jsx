import PlanningPanel from '../components/chat/PlanningPanel.jsx';
import ChatInterface from '../components/ChatInterface.jsx';
import { useChat } from '../hooks/useChat.js';

export default function Chat() {
  const chat = useChat();

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden lg:flex-row">
      <PlanningPanel
        formRef={chat.formRef}
        formData={chat.formData}
        setFormData={chat.setFormData}
        isLoading={chat.isLoading}
        showMoreCities={chat.showMoreCities}
        setShowMoreCities={chat.setShowMoreCities}
        isCustomDays={chat.isCustomDays}
        setIsCustomDays={chat.setIsCustomDays}
        onSubmit={chat.handleFormSubmit}
        onQuickPrompt={chat.handleQuickPrompt}
      />
      <ChatInterface
        cityId={chat.formData.city}
        formData={chat.formData}
        messages={chat.messages}
        isLoading={chat.isLoading}
        loadingText={chat.loadingText}
        chatLoading={chat.chatLoading}
        error={chat.error}
        isDemoSession={chat.isDemoSession}
        input={chat.input}
        setInput={chat.setInput}
        currentPlan={chat.currentPlan}
        bottomRef={chat.bottomRef}
        showQuickChanges={chat.showQuickChanges}
        onSend={chat.sendMessage}
        onQuickChange={chat.handleQuickChange}
        onViewPlan={chat.viewPlan}
        onRetry={chat.retryPlanGeneration}
        t={chat.t}
      />
    </div>
  );
}
