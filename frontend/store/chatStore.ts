import { create } from "zustand";
import type { ChatMessage, WorkflowStep, OptionGroupMessage } from "@/types/chat";

const makeTimestamp = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

const createOptionGroupMessage = (title: string, options: string[]): OptionGroupMessage => ({
  id: `option_group_${crypto.randomUUID()}`,
  role: "assistant",
  type: "option_group",
  title,
  selectedOptionId: undefined,
  options: options.map((option) => ({
    id: `option_${crypto.randomUUID()}`,
    label: option,
    value: option,
    disabled: false,
    selected: false
  })),
  timestamp: makeTimestamp()
});

const createWorkflowStep = (stage: string, description: string): WorkflowStep => ({
  id: `workflow_step_${crypto.randomUUID()}`,
  title: stage,
  description,
  status: "active",
  timestamp: makeTimestamp()
});

type ChatState = {
  open: boolean;
  sessionId?: string;
  messages: ChatMessage[];
  workflowSteps: WorkflowStep[];
  selectedOptions: Record<string, string>;
  currentStage: string;
  connected: boolean;
  setOpen: (open: boolean) => void;
  setSession: (sessionId: string, greeting: string, options: string[]) => void;
  addMessage: (message: ChatMessage) => void;
  addOptionGroup: (title: string, options: string[]) => void;
  selectOption: (groupId: string, optionId: string, value: string) => void;
  appendWorkflowStep: (title: string, description: string) => void;
  setCurrentStage: (stage: string) => void;
  setConnected: (connected: boolean) => void;
};

export const useChatStore = create<ChatState>((set) => ({
  open: false,
  messages: [],
  workflowSteps: [],
  selectedOptions: {},
  currentStage: "",
  connected: false,
  setOpen: (open) => set({ open }),
  setSession: (sessionId, greeting, options) =>
    set({
      sessionId,
      currentStage: "Service Selection",
      messages: [
        {
          id: `message_${crypto.randomUUID()}`,
          role: "assistant",
          type: "text",
          content: greeting,
          timestamp: makeTimestamp()
        },
        createOptionGroupMessage("Select a service", options)
      ],
      workflowSteps: [
        {
          id: `workflow_step_${crypto.randomUUID()}`,
          title: "Service Selection",
          description: "Choose Technical Support or Warranty & Policy.",
          status: "active",
          timestamp: makeTimestamp()
        }
      ],
      selectedOptions: {}
    }),
  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
  addOptionGroup: (title, options) =>
    set((state) => ({ messages: [...state.messages, createOptionGroupMessage(title, options)] })),
  selectOption: (groupId, optionId, value) =>
    set((state) => ({
      messages: state.messages.map((message) =>
        message.type === "option_group" && message.id === groupId
          ? {
              ...message,
              selectedOptionId: optionId,
              options: message.options.map((option) => ({
                ...option,
                selected: option.id === optionId
              }))
            }
          : message
      ),
      selectedOptions: {
        ...state.selectedOptions,
        [groupId]: value
      }
    })),
  appendWorkflowStep: (title, description) =>
    set((state) => {
      if (state.workflowSteps.some((step) => step.title === title && step.status === "active")) {
        return {};
      }

      const updatedWorkflowSteps: WorkflowStep[] = state.workflowSteps.map((step) => ({
        ...step,
        status: step.status === "active" ? "completed" : step.status
      }));

      return {
        workflowSteps: [...updatedWorkflowSteps, createWorkflowStep(title, description)]
      };
    }),
  setCurrentStage: (stage) => set({ currentStage: stage }),
  setConnected: (connected) => set({ connected })
}));
