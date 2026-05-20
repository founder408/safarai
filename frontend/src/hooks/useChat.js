import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { companionChat } from '../services/api.js';
import {
  resolveCityFromParam,
  buildUserPlanMessage,
  getCityDisplayName,
} from '../components/chat/constants.js';
import { useLang } from '../i18n/LanguageContext.jsx';
import { LOADING_KEYS, buildPlanSummary } from '../i18n/translations.js';

function budgetUsd(budget) {
  if (budget === 'budget') return 35;
  if (budget === 'luxury') return 130;
  return 65;
}

function toApiMessages(messages, lang) {
  return messages.map((m) => ({
    role: m.role,
    content: m.plan ? buildPlanSummary(m.plan, lang) : m.content,
  }));
}

export function useChat() {
  const { t, lang } = useLang();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const bottomRef = useRef(null);
  const formRef = useRef(null);
  const loadingIntervalRef = useRef(null);
  const demoTriggeredRef = useRef(false);
  const isDemoRunRef = useRef(false);

  const initialCity = resolveCityFromParam(searchParams.get('city'));

  const [formData, setFormData] = useState({
    city: initialCity,
    days: 3,
    budget: 'mid',
    travelers: 2,
    interests: ['history', 'food', 'architecture'],
  });

  const [showMoreCities, setShowMoreCities] = useState(false);
  const [isCustomDays, setIsCustomDays] = useState(false);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingText, setLoadingText] = useState('');
  const [currentPlan, setCurrentPlan] = useState(null);
  const [input, setInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isDemoSession, setIsDemoSession] = useState(false);

  const buildPrefillMessage = useCallback(
    () => buildUserPlanMessage(formData, t, lang, getCityDisplayName),
    [formData, t, lang]
  );

  const getLoadingMessages = useCallback(
    () => LOADING_KEYS.map((key) => t(key)),
    [t]
  );

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, chatLoading, loadingText]);

  useEffect(() => {
    if (messages.length === 0 && !isLoading) {
      setInput(buildPrefillMessage());
    }
  }, [formData, buildPrefillMessage, messages.length, isLoading]);

  useEffect(() => {
    const paramCity = searchParams.get('city');
    if (paramCity) {
      setFormData((prev) => ({ ...prev, city: resolveCityFromParam(paramCity) }));
    }
  }, [searchParams]);

  useEffect(() => {
    const demoState = location.state?.demo;
    if (!demoState || demoTriggeredRef.current) return;

    demoTriggeredRef.current = true;
    isDemoRunRef.current = true;
    setIsDemoSession(true);

    const city = resolveCityFromParam(location.state?.city || 'Samarkand');
    setFormData({
      city,
      days: location.state?.days || 3,
      budget: location.state?.budget || 'mid',
      travelers: location.state?.travelers || 2,
      interests: location.state?.interests || ['history', 'food'],
    });

    navigate(location.pathname + location.search, { replace: true, state: {} });

    const timer = setTimeout(() => formRef.current?.requestSubmit(), 1000);
    return () => clearTimeout(timer);
  }, [location.state, location.pathname, location.search, navigate]);

  useEffect(() => {
    return () => {
      if (loadingIntervalRef.current) clearInterval(loadingIntervalRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isLoading) return;
    setLoadingText(getLoadingMessages()[0]);
  }, [lang, isLoading, getLoadingMessages]);

  function clearLoadingInterval() {
    if (loadingIntervalRef.current) {
      clearInterval(loadingIntervalRef.current);
      loadingIntervalRef.current = null;
    }
  }

  function startLoadingCycle() {
    const loadingMsgs = getLoadingMessages();
    let i = 0;
    setLoadingText(loadingMsgs[0]);
    loadingIntervalRef.current = setInterval(() => {
      i += 1;
      setLoadingText(loadingMsgs[i % loadingMsgs.length]);
    }, 2500);
  }

  function tripContext(extra = {}) {
    return {
      days: formData.days,
      budget: formData.budget,
      travelers: formData.travelers,
      interests: formData.interests,
      budget_usd: budgetUsd(formData.budget),
      plan: currentPlan,
      lang,
      ...extra,
    };
  }

  function persistPlan(plan) {
    if (!plan?.plan_id) return;
    sessionStorage.setItem(`plan_${plan.plan_id}`, JSON.stringify(plan));
    localStorage.setItem(`plan_${plan.plan_id}`, JSON.stringify(plan));
    setCurrentPlan(plan);
  }

  function appendAssistantMessage(data) {
    const assistantMsg = {
      role: 'assistant',
      content: data.reply,
      usedLocalData: data.usedLocalData,
      isReplan: data.isReplan,
      ...(data.plan ? { plan: data.plan } : {}),
    };

    if (data.plan) persistPlan(data.plan);
    setMessages((prev) => [...prev, assistantMsg]);
  }

  async function handleFormSubmit(e) {
    e?.preventDefault();
    if (!formData.city) return;

    setError(null);
    setIsLoading(true);
    setCurrentPlan(null);
    startLoadingCycle();

    const userMsg = buildUserPlanMessage(formData, t, lang, getCityDisplayName);
    const nextMessages = [...messages, { role: 'user', content: userMsg }];
    setMessages(nextMessages);

    const useDemo = isDemoRunRef.current;

    try {
      const data = await companionChat({
        messages: toApiMessages(nextMessages, lang),
        city: formData.city,
        context: tripContext({ generate_plan: true, demo: useDemo, plan: null }),
      });

      clearLoadingInterval();
      isDemoRunRef.current = false;
      appendAssistantMessage(data);
    } catch (err) {
      clearLoadingInterval();
      isDemoRunRef.current = false;
      const msg = err.message || t('chat_error_title');
      setError(msg);
      setMessages((prev) => [...prev, { role: 'assistant', content: msg, isError: true }]);
    } finally {
      setIsLoading(false);
    }
  }

  async function sendMessage(textOverride, options = {}) {
    const text = (textOverride ?? input).trim();
    if (!text || chatLoading || isLoading) return;

    setInput('');
    setChatLoading(true);
    setError(null);

    const userMessage = { role: 'user', content: text };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);

    try {
      const data = await companionChat({
        messages: toApiMessages(nextMessages, lang),
        city: formData.city,
        context: tripContext(options.contextExtra || {}),
      });
      appendAssistantMessage(data);
    } catch (err) {
      const msg = err.message || t('chat_error_response');
      setMessages((prev) => [...prev, { role: 'assistant', content: msg, isError: true }]);
    } finally {
      setChatLoading(false);
    }
  }

  function handleQuickChange(message) {
    sendMessage(message, { contextExtra: { replan: true } });
  }

  function handleQuickPrompt(prompt) {
    setInput(prompt);
    sendMessage(prompt);
  }

  function viewPlan(plan) {
    const target = plan || currentPlan;
    if (!target?.plan_id) return;
    navigate(`/plan/${target.plan_id}`, { state: { plan: target } });
  }

  function retryPlanGeneration() {
    setError(null);
    formRef.current?.requestSubmit();
  }

  const hasAssistantReply = messages.some((m) => m.role === 'assistant' && !m.isError);
  const showQuickChanges = hasAssistantReply && !isLoading && !chatLoading;

  return {
    formRef,
    formData,
    setFormData,
    showMoreCities,
    setShowMoreCities,
    isCustomDays,
    setIsCustomDays,
    messages,
    isLoading,
    loadingText,
    chatLoading,
    error,
    isDemoSession,
    input,
    setInput,
    currentPlan,
    bottomRef,
    showQuickChanges,
    handleFormSubmit,
    sendMessage,
    handleQuickChange,
    handleQuickPrompt,
    viewPlan,
    retryPlanGeneration,
    t,
  };
}
