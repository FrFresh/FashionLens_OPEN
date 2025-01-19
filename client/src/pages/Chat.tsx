import { useState } from "react";
import ChatInterface from "@/components/ChatInterface";
import { Card } from "@/components/ui/card";

export default function Chat() {
  const [messages, setMessages] = useState<Array<{role: string, content: string}>>([
    {
      role: "assistant",
      content: "Hello! I'm your personal style assistant. How can I help you today?"
    }
  ]);

  return (
    <div className="pt-16">
      <h1 className="text-3xl font-bold mb-6">Style Assistant</h1>
      <Card className="max-w-4xl mx-auto">
        <ChatInterface messages={messages} setMessages={setMessages} />
      </Card>
    </div>
  );
}
