import AuthButton from "@/components/AuthButton";
"use client"

import { useState, useEffect, useRef } from "react"
import { auth, db } from "@/lib/firebase"
import { useAuthState } from "react-firebase-hooks/auth"
import {
  collection,
  addDoc,
  query,
  orderBy,
  serverTimestamp,
  onSnapshot,
} from "firebase/firestore"

export default function ChatPage() {
  const [user] = useAuthState(auth)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState("")
  const bottomRef = useRef(null)

  // 🔁 Listen to Firestore messages in real time
  useEffect(() => {
    const q = query(collection(db, "messages"), orderBy("createdAt", "asc"))
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }))
      setMessages(msgs)
      // scroll to bottom
      bottomRef.current?.scrollIntoView({ behavior: "smooth" })
    })
    return unsubscribe
  }, [])

  // 📤 Send a new message
  const sendMessage = async (e) => {
    e.preventDefault()
    if (!input.trim()) return
    if (!user) return alert("You must be signed in.")

    await addDoc(collection(db, "messages"), {
      text: input,
      uid: user.uid,
      name: user.displayName,
      photoURL: user.photoURL,
      createdAt: serverTimestamp(),
    })
    setInput("")
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <p className="text-gray-600 mb-4">Please sign in to join the chat</p>
        <a
          href="/"
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          Go to Sign In
        </a>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center min-h-screen bg-gray-50 p-4">
      <h1 className="text-2xl font-bold mb-4">💬 Chat Room</h1>
      <div className="w-full max-w-md border rounded-lg p-4 bg-white shadow-sm flex flex-col h-[75vh]">
        <div className="flex-1 overflow-y-auto mb-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-center mb-3 ${
                msg.uid === user.uid ? "justify-end" : "justify-start"
              }`}
            >
              {msg.uid !== user.uid && (
                <img
                  src={msg.photoURL}
                  alt="avatar"
                  className="w-8 h-8 rounded-full mr-2"
                />
              )}
              <div
                className={`px-3 py-2 rounded-lg ${
                  msg.uid === user.uid
                    ? "bg-blue-500 text-white"
                    : "bg-gray-200 text-gray-900"
                }`}
              >
                <p className="text-sm">{msg.text}</p>
              </div>
            </div>
          ))}
          <div ref={bottomRef}></div>
        </div>

        <form onSubmit={sendMessage} className="flex">
          <input
            className="flex-1 border p-2 rounded-l"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message..."
          />
          <button
            type="submit"
            className="bg-blue-500 text-white px-4 rounded-r hover:bg-blue-600"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  )
}

export default function Home() {
  return (
    <main className="flex flex-col items-center justify-center min-h-screen p-8 space-y-6">
      <h1 className="text-3xl font-bold">💬 Firebase Chat App</h1>
      <p className="text-gray-500">Sign in to start chatting</p>
      <AuthButton />
      <a
        href="/chat"
        className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
      >
        Go to Chat
      </a>
    </main>
  );
}
