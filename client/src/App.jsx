// import React, { useState, useEffect, useRef } from 'react';
// import { v4 as uuidv4 } from 'uuid'; // For generating unique session IDs
// import { MessageCircle, Plus, Send, Sparkles, Bot, User, Trash2, Menu, X, ChevronLeft } from 'lucide-react'; // Lucide icons

// // Main App component
// export default function App() {
//     const [chatSessions, setChatSessions] = useState([]);
//     // State to hold the ID of the currently active chat session
//     const [activeChatId, setActiveChatId] = useState(null);
//     // State to hold the current user input
//     const [input, setInput] = useState('');
//     // State to track if the API is processing a message (for bot response or history fetch)
//     const [isLoading, setIsLoading] = useState(false);
//     // State to track if the bot is currently streaming a response (for input disabling and UI feedback)
//     const [isStreaming, setIsStreaming] = useState(false);
//     // Ref for the messages container to enable auto-scrolling
//     const messagesEndRef = useRef(null);
//     // State for sidebar collapse
//     const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
//     // State for mobile sidebar visibility
//     const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

//     // Static User ID - can be made dynamic if your authentication system provides it
//     // const userId = 'react_user_123'; 
//     const [userId, setUserId] = useState(() => {
//         let storedUserId = localStorage.getItem('chatUserId');
//         if (!storedUserId) {
//             storedUserId = uuidv4();
//             localStorage.setItem('chatUserId', storedUserId);
//         }
//         return storedUserId;
//     }); 
//     // Function to scroll to the latest message
//     const scrollToBottom = () => {
//         messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
//     };

//     // Effect to scroll to the bottom whenever messages in the active chat update
//     useEffect(() => {
//         scrollToBottom();
//     }, [chatSessions, activeChatId]); // Depend on chatSessions and activeChatId

//     // Effect to load chat sessions and active chat ID from local storage on initial mount
//     useEffect(() => {
//         try {
//             const storedSessions = localStorage.getItem('chatSessions');
//             const storedActiveChatId = localStorage.getItem('activeChatId');

//             if (storedSessions) {
//                 const parsedSessions = JSON.parse(storedSessions);
//                 setChatSessions(parsedSessions);

//                 if (storedActiveChatId && parsedSessions.some(s => s.id === storedActiveChatId)) {
//                     setActiveChatId(storedActiveChatId);
//                     const activeSession = parsedSessions.find(s => s.id === storedActiveChatId);
//                     if (activeSession && activeSession.messages.length === 0) {
//                         fetchChatHistory(storedActiveChatId);
//                     }
//                 } else if (parsedSessions.length > 0) {
//                     setActiveChatId(parsedSessions[parsedSessions.length - 1].id);
//                     const mostRecentSession = parsedSessions[parsedSessions.length - 1];
//                     if (mostRecentSession.messages.length === 0) {
//                         fetchChatHistory(mostRecentSession.id);
//                     }
//                 } else {
//                     handleNewChat();
//                 }
//             } else {
//                 handleNewChat();
//             }
            
//         } catch (error) {
//             console.error("Error loading from local storage:", error);
//             handleNewChat();
//         }
//     }, []); // Run only once on mount

//     // Effect to save chat sessions and active chat ID to local storage whenever they change
//     useEffect(() => {
//         if (chatSessions.length > 0) {
//             localStorage.setItem('chatSessions', JSON.stringify(chatSessions));
//         } else {
//             localStorage.removeItem('chatSessions');
//         }
//     }, [chatSessions]);

//     useEffect(() => {
//         if (activeChatId) {
//             localStorage.setItem('activeChatId', activeChatId);
//         } else {
//             localStorage.removeItem('activeChatId');
//         }
//     }, [activeChatId]);

//     // Function to fetch chat history for a specific session ID from the backend
//     const fetchChatHistory = async (chatId) => {
//         setIsLoading(true);
//         try {
//             // Corrected endpoint path for history
//             const response = await fetch(`http://localhost:8000/api/v1/history`);
//             if (!response.ok) {
//                 if (response.status === 404) {
//                     console.warn(`No history found for chat ID: ${chatId}. Starting fresh for this session.`);
//                     setChatSessions(prevSessions =>
//                         prevSessions.map(session =>
//                             session.id === chatId ? { ...session, messages: [] } : session
//                         )
//                     );
//                     return;
//                 }
//                 throw new Error(`HTTP error! status: ${response.status}`);
//             }
//     //         const data = await response.json();
            
//     //         if (data.history && Array.isArray(data.history)) {
//     //             const formattedMessages = data.history.map(msg => ({ 
//     //                 id: crypto.randomUUID(),
//     //                 ...msg, 
//     //                 isStreaming: false 
//     //             }));
//     //             setChatSessions(prevSessions =>
//     //                 prevSessions.map(session =>
//     //                     session.id === chatId ? { ...session, messages: formattedMessages } : session
//     //                 )
//     //             );
//     //         } else {
//     //             console.warn("Fetched history has unexpected format:", data);
//     //             setChatSessions(prevSessions =>
//     //                 prevSessions.map(session =>
//     //                     session.id === chatId ? { ...session, messages: [] } : session
//     //                 )
//     //             );
//     //         }
//     //     } catch (error) {
//     //         console.error(`Error fetching history for chat ID ${chatId}:`, error);
//     //         setChatSessions(prevSessions =>
//     //             prevSessions.map(session =>
//     //                 session.id === chatId ? { ...session, messages: [] } : session
//     //             )
//     //         );
//     //     } finally {
//     //         setIsLoading(false);
//     //     }
//     // };
//      if (data.sessions && Array.isArray(data.sessions)) {
//             // 🔹 Changed: map through `sessions` instead of single history
//             const formattedSessions = data.sessions.map(s => ({
//                 id: s.session_id, // 🔹 Backend sends `session_id`, map it to `id`
//                 messages: s.history.map(msg => ({
//                     id: crypto.randomUUID(),
//                     ...msg,
//                     isStreaming: false
//                 }))
//             }));

//             // 🔹 Changed: replace ALL sessions in state, not just one
//             setChatSessions(formattedSessions);

//             // 🔹 Changed: handle activeChatId across multiple sessions
//             const existing = formattedSessions.find(s => s.id === chatId);
//             if (existing) {
//                 setActiveChatId(chatId);
//             } else if (formattedSessions.length > 0) {
//                 setActiveChatId(formattedSessions[formattedSessions.length - 1].id);
//             }
//         } else {
//             console.warn("Fetched history has unexpected format:", data);
//         }
//     } catch (error) {
//         console.error("Error fetching chat history:", error);
//     } finally {
//         setIsLoading(false);
//     }
// };

//     // Function to create a new chat session
//     const handleNewChat = () => {
//         const newChatId = uuidv4(); // Use uuidv4 for robust unique ID
//         const newChatSession = {
//             id: newChatId,
//             title: 'New Chat',
//             messages: []
//         };
//         setChatSessions(prevSessions => [...prevSessions, newChatSession]);
//         setActiveChatId(newChatId);
//         setMobileMenuOpen(false);
//     };

//     // Function to handle sending a message
//     const handleSend = async () => {
//         if (input.trim() === '' || !activeChatId) return;

//         const userMessage = { id: uuidv4(), text: input, sender: 'user', isStreaming: false };
//         const botMessageId = uuidv4();
        
//         setChatSessions(prevSessions =>
//             prevSessions.map(session => {
//                 if (session.id === activeChatId) {
//                     const isFirstMessage = session.messages.length === 0;
//                     return {
//                         ...session,
//                         title: isFirstMessage ? input.substring(0, 30) + (input.length > 30 ? '...' : '') : session.title,
//                         messages: [
//                             ...session.messages, 
//                             userMessage, 
//                             { id: botMessageId, sender: 'bot', text: '', isStreaming: true } // Placeholder for streaming
//                         ],
//                     };
//                 }
//                 return session;
//             })
//         );
        
//         const currentInput = input;
//         setInput('');
//         setIsLoading(true);
//         setIsStreaming(true);

//         try {
//             // Corrected payload to match backend's ChatRequest model
//             const response = await fetch('http://localhost:8000/api/v1/chat', {
//                 method: 'POST',
//                 headers: { 'Content-Type': 'application/json' },
//                 body: JSON.stringify({ 
//                     session_id: activeChatId, // Backend expects session_id
//                     message: currentInput,   // Backend expects message
//                     user_id: userId 
//                 }),
//             });

//             if (!response.ok) {
//                 const errorData = await response.json();
//                 throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
//             }

//             // Use TextDecoderStream for reliable text decoding
//             const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
//             let accumulatedResponse = '';
//             let buffer = ''; // Buffer for incomplete SSE lines

//             while (true) {
//                 const { done, value } = await reader.read(); // 'value' is now a string
//                 if (done) {
//                     console.log('Stream complete.');
//                     break;
//                 }

//                 buffer += value; // Add the decoded string chunk to buffer

//                 // Process complete SSE lines from the buffer
//                 const lines = buffer.split('\n\n');
//                 buffer = lines.pop(); // Keep the last (potentially incomplete) line in the buffer

//                 for (const line of lines) {
//                     if (line.startsWith('data: ')) {
//                         const data = line.substring(6); // Remove 'data: ' prefix
//                         try {
//                             const parsedData = JSON.parse(data);
//                             if (parsedData.type === 'chunk') {
//                                 accumulatedResponse += parsedData.content;
//                                 // Update the specific bot message in state with the new chunk
//                                 // This functional update ensures immediate UI re-render
//                                 setChatSessions(prevSessions =>
//                                     prevSessions.map(session =>
//                                         session.id === activeChatId
//                                             ? {
//                                                 ...session,
//                                                 messages: session.messages.map(msg =>
//                                                     msg.id === botMessageId ? { ...msg, text: accumulatedResponse } : msg
//                                                 ),
//                                             }
//                                             : session
//                                     )
//                                 );
//                                 scrollToBottom(); // Scroll after each chunk update
//                             } else if (parsedData.type === 'error') {
//                                 console.error('Bot Error:', parsedData.content);
//                                 accumulatedResponse += `Error: ${parsedData.content}`;
//                                 setChatSessions(prevSessions =>
//                                     prevSessions.map(session =>
//                                         session.id === activeChatId
//                                             ? {
//                                                 ...session,
//                                                 messages: session.messages.map(msg =>
//                                                     msg.id === botMessageId ? { ...msg, text: accumulatedResponse, isStreaming: false } : msg
//                                                 ),
//                                             }
//                                             : session
//                                     )
//                                 );
//                             } else if (Object.keys(parsedData).length === 0) {
//                                 console.log('End of stream signal received from backend.');
//                             }
//                         } catch (e) {
//                             console.error('Error parsing JSON from stream:', e, data);
//                             accumulatedResponse += `[Parse Error: ${data}]`;
//                             setChatSessions((prevSessions) =>
//                                 prevSessions.map((session) =>
//                                     session.id === activeChatId
//                                         ? {
//                                             ...session,
//                                             messages: session.messages.map((msg) =>
//                                                 msg.id === botMessageId ? { ...msg, text: accumulatedResponse, isStreaming: false } : msg
//                                             ),
//                                         }
//                                         : session
//                                 )
//                             );
//                         }
//                     }
//                 }
//             }

//             // After the stream is fully received, update the message to mark it as not streaming
//             setChatSessions((prevSessions) =>
//                 prevSessions.map((session) =>
//                     session.id === activeChatId
//                         ? {
//                             ...session,
//                             messages: session.messages.map((msg) =>
//                                 msg.id === botMessageId ? { ...msg, isStreaming: false } : msg
//                             ),
//                         }
//                         : session
//                 )
//             );
//         } catch (error) {
//             console.error("Error sending message or during streaming:", error);
//             const errorMessage = { 
//                 id: uuidv4(), // Use uuidv4 for consistency
//                 text: `Sorry, something went wrong: ${error.message}. Please try again.`, 
//                 sender: 'bot', 
//                 isStreaming: false 
//             };
            
//             setChatSessions(prevSessions =>
//                 prevSessions.map(session => {
//                     if (session.id === activeChatId) {
//                         const existingBotMessageIndex = session.messages.findIndex(msg => msg.id === botMessageId);
//                         if (existingBotMessageIndex !== -1) {
//                             const updatedMessages = [...session.messages];
//                             updatedMessages[existingBotMessageIndex] = errorMessage;
//                             return { ...session, messages: updatedMessages };
//                         } else {
//                             return { ...session, messages: [...session.messages, errorMessage] };
//                         }
//                     }
//                     return session;
//                 })
//             );
//         } finally {
//             setIsLoading(false);
//             setIsStreaming(false);
//         }
//     };

//     // Handle Enter key press for sending messages
//     const handleKeyPress = (e) => {
//         if (e.key === 'Enter' && !e.shiftKey && !isLoading) { // Ensure not loading/streaming
//             e.preventDefault();
//             handleSend();
//         }
//     };

//     // Function to delete a chat session
//     const deleteChat = (chatId, e) => {
//         e.stopPropagation();
//         setChatSessions(prev => {
//             const updatedSessions = prev.filter(session => session.id !== chatId);
//             if (activeChatId === chatId) {
//                 if (updatedSessions.length > 0) {
//                     setActiveChatId(updatedSessions[0].id);
//                 } else {
//                     setActiveChatId(null);
//                     handleNewChat();
//                 }
//             }
//             return updatedSessions;
//         });
//     };

//     // Function to select a chat session
//     const selectChat = (chatId) => {
//         setActiveChatId(chatId);
//         setMobileMenuOpen(false);

//         const selectedSession = chatSessions.find(s => s.id === chatId);
//         if (selectedSession && selectedSession.messages.length === 0) {
//             fetchChatHistory(chatId);
//         }
//     };

//     // Get the messages for the currently active chat
//     const activeChatMessages = chatSessions.find(s => s.id === activeChatId)?.messages || [];
//     const activeChat = chatSessions.find(s => s.id === activeChatId);

//     return (
//         <div className="flex h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 overflow-hidden font-inter">
//             {/* Tailwind CSS CDN - ensures Tailwind classes are available */}
//             <script src="https://cdn.tailwindcss.com"></script>

//             {/* Animated Background */}
//             <div className="absolute inset-0 overflow-hidden pointer-events-none">
//                 <div className="absolute -inset-10 opacity-50">
//                     <div className="absolute top-0 -left-4 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
//                     <div className="absolute top-0 -right-4 w-72 h-72 bg-yellow-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
//                     <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
//                 </div>
//             </div>

//             {/* Mobile Menu Overlay */}
//             {mobileMenuOpen && (
//                 <div 
//                     className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
//                     onClick={() => setMobileMenuOpen(false)}
//                 ></div>
//             )}

//             {/* Sidebar */}
//             <aside className={`
//                 ${sidebarCollapsed ? 'w-20' : 'w-80'}
//                 fixed lg:relative top-0 left-0 h-full z-50 lg:z-auto
//                 backdrop-blur-xl bg-white/10 border-r border-white/20 
//                 transition-all duration-300 ease-in-out flex flex-col
//                 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
//                 overflow-hidden
//             `}>
//                 {/* Glassmorphism overlay */}
//                 <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-white/5 backdrop-blur-xl"></div>
                
//                 <div className="relative z-10 flex flex-col h-full min-w-0">
//                     {/* Header */}
//                     <header className="p-4 lg:p-6 border-b border-white/10 flex-shrink-0">
//                         <div className="flex items-center justify-between">
//                             {!sidebarCollapsed && (
//                                 <div className="flex items-center gap-3 min-w-0">
//                                     <div className="w-8 lg:w-10 h-8 lg:h-10 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0">
//                                         <MessageCircle className="w-4 lg:w-6 h-4 lg:h-6 text-white" />
//                                     </div>
//                                     <h2 className="text-lg lg:text-xl font-bold text-white truncate">Chats</h2>
//                                 </div>
//                             )}
//                             <div className="flex items-center gap-2 flex-shrink-0">
//                                 {!sidebarCollapsed && (
//                                     <button 
//                                         onClick={handleNewChat}
//                                         className="group relative p-2 lg:p-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 transition-all duration-300 transform hover:scale-110 shadow-lg hover:shadow-purple-500/25"
//                                     >
//                                         <Plus className="w-4 lg:w-5 h-4 lg:h-5 text-white" />
//                                         <div className="absolute inset-0 rounded-xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
//                                     </button>
//                                 )}
//                                 {/* Desktop toggle button */}
//                                 <button 
//                                     onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
//                                     className="hidden lg:block p-2 lg:p-3 rounded-xl bg-white/10 hover:bg-white/20 transition-all duration-300"
//                                 >
//                                     <ChevronLeft className={`w-4 lg:w-5 h-4 lg:h-5 text-white transition-transform duration-300 ${sidebarCollapsed ? 'rotate-180' : ''}`} />
//                                 </button>
//                                 {/* Mobile close button */}
//                                 <button 
//                                     onClick={() => setMobileMenuOpen(false)}
//                                     className="lg:hidden p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-all duration-300"
//                                 >
//                                     <X className="w-5 h-5 text-white" />
//                                 </button>
//                             </div>
//                         </div>
                        
//                         {/* Collapsed state new chat button */}
//                         {sidebarCollapsed && (
//                             <div className="mt-4 flex justify-center">
//                                 <button 
//                                     onClick={handleNewChat}
//                                     className="group relative p-2 lg:p-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 transition-all duration-300 transform hover:scale-110 shadow-lg hover:shadow-purple-500/25"
//                                 >
//                                     <Plus className="w-4 lg:w-5 h-4 lg:h-5 text-white" />
//                                     <div className="absolute inset-0 rounded-xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
//                                 </button>
//                             </div>
//                         )}
//                     </header>

//                     {/* Chat List */}
//                     <div className="flex-1 overflow-y-auto p-3 lg:p-4 space-y-2 scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent">
//                         {chatSessions.map((session, index) => (
//                             <div
//                                 key={session.id}
//                                 onClick={() => selectChat(session.id)}
//                                 className={`group relative p-3 lg:p-4 rounded-2xl cursor-pointer transition-all duration-300 transform hover:scale-[1.02] ${
//                                     activeChatId === session.id 
//                                         ? 'bg-gradient-to-r from-purple-500/30 to-pink-500/30 shadow-lg shadow-purple-500/20 border border-purple-500/30' 
//                                         : 'hover:bg-white/10 border border-transparent hover:border-white/20'
//                                 }`}
//                                 style={{
//                                     animationDelay: `${index * 100}ms`
//                                 }}
//                             >
//                                 {sidebarCollapsed ? (
//                                     <div className="flex justify-center">
//                                         <div className="w-6 lg:w-8 h-6 lg:h-8 rounded-lg bg-gradient-to-r from-purple-400 to-pink-400 flex items-center justify-center text-white font-bold text-xs lg:text-sm">
//                                             {session.title.charAt(0).toUpperCase()}
//                                         </div>
//                                     </div>
//                                 ) : (
//                                     <>
//                                         <div className="flex items-start gap-3 pr-8">
//                                             <div className="w-6 lg:w-8 h-6 lg:h-8 rounded-lg bg-gradient-to-r from-purple-400 to-pink-400 flex items-center justify-center text-white font-bold text-xs lg:text-sm flex-shrink-0">
//                                                 {session.title.charAt(0).toUpperCase()}
//                                             </div>
//                                             <div className="flex-1 min-w-0">
//                                                 <p className="text-white font-medium truncate text-sm lg:text-base">{session.title}</p>
//                                                 <p className="text-white/60 text-xs lg:text-sm">
//                                                     {session.messages.length} messages
//                                                 </p>
//                                             </div>
//                                         </div>
//                                         <button
//                                             onClick={(e) => deleteChat(session.id, e)}
//                                             className="absolute top-2 right-2 p-1.5 lg:p-2 rounded-lg bg-red-500/20 hover:bg-red-500/40 text-red-400 hover:text-red-300 opacity-0 group-hover:opacity-100 transition-all duration-300"
//                                         >
//                                             <Trash2 className="w-3 lg:w-4 h-3 lg:h-4" />
//                                         </button>
//                                     </>
//                                 )}
//                             </div>
//                         ))}
//                     </div>
//                 </div>
//             </aside>

//             {/* Main Chat Area */}
//             <div className="flex flex-col flex-1 relative w-full lg:w-auto min-w-0">
//                 {/* Glassmorphism overlay */}
//                 <div className="absolute inset-0 backdrop-blur-sm bg-white/5"></div>
                
//                 <div className="relative z-10 flex flex-col h-full min-w-0">
//                     {/* Header */}
//                     <header className="backdrop-blur-xl bg-white/10 border-b border-white/20 p-4 lg:p-6 flex-shrink-0">
//                         <div className="flex items-center justify-between lg:justify-center">
//                             {/* Mobile menu button */}
//                             <button
//                                 onClick={() => setMobileMenuOpen(true)}
//                                 className="lg:hidden p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-all duration-300"
//                             >
//                                 <Menu className="w-6 h-6 text-white" />
//                             </button>
                            
//                             <div className="flex items-center gap-3 lg:gap-4 min-w-0">
//                                 <div className="w-10 lg:w-12 h-10 lg:h-12 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center shadow-lg flex-shrink-0">
//                                     <Sparkles className="w-5 lg:w-7 h-5 lg:h-7 text-white animate-pulse" />
//                                 </div>
//                                 <div className="min-w-0">
//                                     <h1 className="text-xl lg:text-3xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent truncate">
//                                         AI Assistant
//                                     </h1>
//                                     <p className="text-white/60 text-xs lg:text-sm truncate">
//                                         {activeChat?.title || 'Select a chat to start'}
//                                     </p>
//                                 </div>
//                             </div>
                            
//                             {/* Spacer for mobile */}
//                             <div className="w-10 lg:hidden"></div>
//                         </div>
//                     </header>

//                     {/* Messages */}
//                     <main className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-4 lg:space-y-6 scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent">
//                         {activeChatMessages.length === 0 && !isLoading ? (
//                             <div className="flex flex-col items-center justify-center h-full text-center px-4">
//                                 <div className="w-16 lg:w-24 h-16 lg:h-24 rounded-3xl bg-gradient-to-r from-purple-500/20 to-pink-500/20 flex items-center justify-center mb-4 lg:mb-6 animate-bounce">
//                                     <MessageCircle className="w-8 lg:w-12 h-8 lg:h-12 text-purple-400" />
//                                 </div>
//                                 <h3 className="text-xl lg:text-2xl font-bold text-white mb-2">Start a conversation</h3>
//                                 <p className="text-white/60 max-w-md text-sm lg:text-base">
//                                     Send a message to begin chatting with your AI assistant. Ask questions, get help, or just have a friendly conversation!
//                                 </p>
//                             </div>
//                         ) : (
//                             activeChatMessages.map((msg, index) => (
//                                 <div 
//                                     key={msg.id}
//                                     className={`flex items-end gap-3 lg:gap-4 animate-fadeIn ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
//                                     style={{ animationDelay: `${index * 100}ms` }}
//                                 >
//                                     {msg.sender === 'bot' && (
//                                         <div className="w-8 lg:w-10 h-8 lg:h-10 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0 shadow-lg">
//                                             <Bot className="w-4 lg:w-6 h-4 lg:h-6 text-white" />
//                                         </div>
//                                     )}
//                                     <div className={`group relative max-w-xs sm:max-w-sm md:max-w-md lg:max-w-xl px-4 lg:px-6 py-3 lg:py-4 rounded-3xl shadow-lg backdrop-blur-xl transition-all duration-300 hover:scale-[1.02] ${
//                                         msg.sender === 'user' 
//                                             ? 'bg-gradient-to-r from-purple-500/90 to-pink-500/90 text-white rounded-br-md shadow-purple-500/25' 
//                                             : 'bg-white/10 text-white border border-white/20 rounded-bl-md hover:bg-white/15'
//                                     }`}>
//                                         <p className="text-sm lg:text-base leading-relaxed whitespace-pre-wrap">
//                                             {msg.text}
//                                             {msg.isStreaming && (
//                                                 <span className="animate-pulse text-gray-600">_</span>
//                                             )} 
//                                         </p>
//                                         <div className="absolute inset-0 rounded-3xl bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
//                                     </div>
//                                     {msg.sender === 'user' && (
//                                         <div className="w-8 lg:w-10 h-8 lg:h-10 rounded-2xl bg-gradient-to-r from-slate-600 to-slate-700 flex items-center justify-center flex-shrink-0 shadow-lg">
//                                             <User className="w-4 lg:w-6 h-4 lg:h-6 text-white" />
//                                         </div>
//                                     )}
//                                 </div>
//                             ))
//                         )}
                        
//                         {isLoading && activeChatMessages.length === 0 && (
//                              <div className="flex justify-start items-end gap-3 lg:gap-4 animate-fadeIn">
//                                 <div className="w-8 lg:w-10 h-8 lg:h-10 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center shadow-lg">
//                                     <Bot className="w-4 lg:w-6 h-4 lg:h-6 text-white" />
//                                 </div>
//                                 <div className="max-w-xs px-4 lg:px-6 py-3 lg:py-4 rounded-3xl rounded-bl-md bg-white/10 backdrop-blur-xl border border-white/20">
//                                     <div className="flex items-center justify-center space-x-2">
//                                         <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
//                                         <div className="w-2 h-2 bg-pink-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
//                                         <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"></div>
//                                     </div>
//                                     <p className="text-white/70 text-sm mt-2">Loading history...</p>
//                                 </div>
//                             </div>
//                         )}
//                         <div ref={messagesEndRef} />
//                     </main>

//                     {/* Input Area */}
//                     <footer className="backdrop-blur-xl bg-white/10 border-t border-white/20 p-4 lg:p-6 flex-shrink-0">
//                         <div className="max-w-4xl mx-auto">
//                             <div className="relative flex items-center gap-2 lg:gap-4">
//                                 <div className="flex-1 relative">
//                                     <textarea
//                                         value={input}
//                                         onChange={(e) => setInput(e.target.value)}
//                                         onKeyPress={handleKeyPress}
//                                         placeholder={activeChatId ? (isStreaming ? "Bot is typing..." : "Type your message...") : "Start a new chat to begin"}
//                                         rows={1}
//                                         className="w-full bg-white/10 backdrop-blur-xl border-2 border-white/20 focus:border-purple-500/50 rounded-2xl py-3 lg:py-4 px-4 lg:px-6 text-white placeholder-white/50 focus:outline-none transition-all duration-300 resize-none scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent text-sm lg:text-base"
//                                         style={{ minHeight: '48px', maxHeight: '200px' }}
//                                         disabled={isStreaming || !activeChatId}
//                                     />
//                                     <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-500/20 to-pink-500/20 opacity-0 focus-within:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
//                                 </div>
//                                 <button
//                                     onClick={handleSend}
//                                     disabled={isStreaming || !activeChatId || input.trim() === ''}
//                                     className="group relative p-3 lg:p-4 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed text-white font-bold focus:outline-none focus:ring-4 focus:ring-purple-500/30 transition-all duration-300 transform hover:scale-110 disabled:hover:scale-100 shadow-lg hover:shadow-purple-500/25 flex-shrink-0"
//                                 >
//                                     <Send className="w-5 lg:w-6 h-5 lg:h-6" />
//                                     <div className="absolute inset-0 rounded-2xl bg-white/20 opacity-0 group-hover:opacity-100 group-disabled:opacity-0 transition-opacity duration-300"></div>
//                                 </button>
//                             </div>
//                         </div>
//                     </footer>
//                 </div>
//             </div>

//             <style>{`
//                 /* Font import for Inter */
//                 @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap');

//                 .font-inter {
//                     font-family: 'Inter', sans-serif;
//                 }

//                 @keyframes blob {
//                     0% { transform: translate(0px, 0px) scale(1); }
//                     33% { transform: translate(30px, -50px) scale(1.1); }
//                     66% { transform: translate(-20px, 20px) scale(0.9); }
//                     100% { transform: translate(0px, 0px) scale(1); }
//                 }
//                 @keyframes fadeIn {
//                     from { opacity: 0; transform: translateY(20px); }
//                     to { opacity: 1; transform: translateY(0); }
//                 }
//                 .animate-blob {
//                     animation: blob 7s infinite;
//                 }
//                 .animation-delay-2000 {
//                     animation-delay: 2s;
//                 }
//                 .animation-delay-4000 {
//                     animation-delay: 4s;
//                 }
//                 .animate-fadeIn {
//                     animation: fadeIn 0.6s ease-out forwards;
//                 }
//                 .scrollbar-thin {
//                     scrollbar-width: thin;
//                 }
//                 .scrollbar-thumb-white\/20::-webkit-scrollbar-thumb {
//                     background-color: rgba(255, 255, 255, 0.2);
//                     border-radius: 9999px;
//                 }
//                 .scrollbar-track-transparent::-webkit-scrollbar-track {
//                     background-color: transparent;
//                 }
//                 .scrollbar-thin::-webkit-scrollbar {
//                     width: 6px;
//                 }
//             `}</style>
//         </div>
//     );
// }



import React, { useState, useEffect, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid'; // For generating unique session IDs
import { MessageCircle, Plus, Send, Sparkles, Bot, User, Trash2, Menu, X, ChevronLeft } from 'lucide-react'; // Lucide icons

// Main App component
export default function App() {
    const [chatSessions, setChatSessions] = useState([]);
    // State to hold the ID of the currently active chat session
    const [activeChatId, setActiveChatId] = useState(null);
    // State to hold the current user input
    const [input, setInput] = useState('');
    // State to track if the API is processing a message (for bot response or history fetch)
    const [isLoading, setIsLoading] = useState(false);
    // State to track if the bot is currently streaming a response (for input disabling and UI feedback)
    const [isStreaming, setIsStreaming] = useState(false);
    // Ref for the messages container to enable auto-scrolling
    const messagesEndRef = useRef(null);
    // State for sidebar collapse
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    // State for mobile sidebar visibility
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    // Static User ID - can be made dynamic if your authentication system provides it
    const [userId, setUserId] = useState(() => {
        let storedUserId = localStorage.getItem('chatUserId');
        if (!storedUserId) {
            storedUserId = uuidv4();
            localStorage.setItem('chatUserId', storedUserId);
        }
        return storedUserId;
    });

    // Function to scroll to the latest message
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    // Effect to scroll to the bottom whenever messages in the active chat update
    useEffect(() => {
        scrollToBottom();
    }, [chatSessions, activeChatId]); // Depend on chatSessions and activeChatId

    // Effect to load chat sessions from backend on initial mount
    useEffect(() => {
        const loadInitialData = async () => {
            setIsLoading(true);
            try {
                const response = await fetch(`http://localhost:8000/api/v1/history`);

                if (response.ok) {
                    const data = await response.json();
                    if (data.sessions && Array.isArray(data.sessions) && data.sessions.length > 0) {
                        const formattedSessions = data.sessions.map(s => ({
                            id: s.session_id,
                            title: s.history.length > 0 ? s.history[0].message.substring(0, 30) + (s.history[0].message.length > 30 ? '...' : '') : 'New Chat',
                            messages: s.history.map(msg => ({
                                id: uuidv4(),
                                text: msg.message,
                                sender: msg.user === 'user' ? 'user' : 'bot',
                                isStreaming: false,
                                // MODIFICATION HERE: Assume the backend provides 'created_at' for historical messages
                                createdAt: msg.created_at || new Date().toISOString()
                            }))
                        })).reverse(); // Show most recent chats first
                        setChatSessions(formattedSessions);
                        setActiveChatId(formattedSessions[0].id);
                        return;
                    }
                } else if (response.status !== 404) {
                    // Log errors that are not 'Not Found'
                    console.error("Failed to fetch history:", response.statusText);
                }

                // Fallback to local storage if API fails, is empty, or returns 404
                const storedSessions = localStorage.getItem('chatSessions');
                if (storedSessions) {
                    const parsedSessions = JSON.parse(storedSessions);
                    if (parsedSessions.length > 0) {
                        setChatSessions(parsedSessions);
                        const storedActiveChatId = localStorage.getItem('activeChatId');
                        if (storedActiveChatId && parsedSessions.some(s => s.id === storedActiveChatId)) {
                            setActiveChatId(storedActiveChatId);
                        } else {
                            setActiveChatId(parsedSessions[0].id);
                        }
                    } else {
                        handleNewChat();
                    }
                } else {
                    handleNewChat();
                }

            } catch (error) {
                console.error("Error loading initial data:", error);
                handleNewChat(); // Start fresh if there's a network error
            } finally {
                setIsLoading(false);
            }
        };

        loadInitialData();
    }, []);

    // Effect to save chat sessions and active chat ID to local storage whenever they change
    useEffect(() => {
        if (chatSessions.length > 0) {
            localStorage.setItem('chatSessions', JSON.stringify(chatSessions));
        } else {
            localStorage.removeItem('chatSessions');
        }
    }, [chatSessions]);

    useEffect(() => {
        if (activeChatId) {
            localStorage.setItem('activeChatId', activeChatId);
        } else {
            localStorage.removeItem('activeChatId');
        }
    }, [activeChatId]);

    // Function to create a new chat session
    const handleNewChat = () => {
        const newChatId = uuidv4();
        const newChatSession = {
            id: newChatId,
            title: 'New Chat',
            messages: []
        };
        setChatSessions(prevSessions => [newChatSession, ...prevSessions]);
        setActiveChatId(newChatId);
        setMobileMenuOpen(false);
    };

    // Function to handle sending a message
    const handleSend = async () => {
        if (input.trim() === '' || !activeChatId) return;

        // MODIFICATION HERE: Add 'createdAt' timestamp to the new user message
        const userMessage = { id: uuidv4(), text: input, sender: 'user', isStreaming: false, createdAt: new Date().toISOString() };
        const botMessageId = uuidv4();

        setChatSessions(prevSessions =>
            prevSessions.map(session => {
                if (session.id === activeChatId) {
                    const isFirstMessage = session.messages.length === 0;
                    return {
                        ...session,
                        title: isFirstMessage ? input.substring(0, 30) + (input.length > 30 ? '...' : '') : session.title,
                        messages: [
                            ...session.messages,
                            userMessage,
                            // MODIFICATION HERE: Add 'createdAt' timestamp to the bot's placeholder message
                            { id: botMessageId, sender: 'bot', text: '', isStreaming: true, createdAt: new Date().toISOString() }
                        ],
                    };
                }
                return session;
            })
        );

        const currentInput = input;
        setInput('');
        setIsLoading(true);
        setIsStreaming(true);

        try {
            const response = await fetch('http://localhost:8000/api/v1/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    session_id: activeChatId,
                    message: currentInput,
                    user_id: userId
                }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
            }

            const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
            let buffer = '';
            let accumulatedResponse = ''; // Accumulator for the streaming response

            while (true) {
                const { done, value } = await reader.read();
                if (done) {
                    break;
                }

                buffer += value;
                const lines = buffer.split('\n\n');
                buffer = lines.pop(); // Keep the last (potentially incomplete) line

                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        const data = line.substring(6);
                        try {
                            if (data.trim() === '{}') continue;
                            
                            const parsedData = JSON.parse(data);
                            
                            if (parsedData.type === 'chunk' && parsedData.content) {
                                accumulatedResponse += parsedData.content; // Use accumulator
                                
                                setChatSessions(prevSessions =>
                                    prevSessions.map(session =>
                                        session.id === activeChatId
                                            ? {
                                                ...session,
                                                messages: session.messages.map(msg =>
                                                    // Update with the full accumulated response
                                                    msg.id === botMessageId ? { ...msg, text: accumulatedResponse } : msg
                                                ),
                                            }
                                            : session
                                    )
                                );
                            } else if (parsedData.type === 'error') {
                                console.error('Bot Error:', parsedData.content);
                                accumulatedResponse += `\n\nError: ${parsedData.content}`;
                                setChatSessions(prevSessions =>
                                    prevSessions.map(session =>
                                        session.id === activeChatId
                                            ? { ...session, messages: session.messages.map(msg => msg.id === botMessageId ? { ...msg, text: accumulatedResponse, isStreaming: false } : msg) }
                                            : session
                                    )
                                );
                            }
                        } catch (e) {
                            console.error('Error parsing JSON from stream:', e, `Received data: "${data}"`);
                        }
                    }
                }
            }
        } catch (error) {
            console.error("Error sending message or during streaming:", error);
            const errorMessage = {
                id: botMessageId,
                text: `Sorry, something went wrong: ${error.message}. Please try again.`,
                sender: 'bot',
                isStreaming: false
            };
            setChatSessions(prevSessions =>
                prevSessions.map(session =>
                    session.id === activeChatId
                        ? { ...session, messages: session.messages.map(m => m.id === botMessageId ? errorMessage : m) }
                        : session
                )
            );
        } finally {
            setIsLoading(false);
            setIsStreaming(false);
            // Final state update to ensure the streaming cursor is removed
            setChatSessions(prevSessions =>
                prevSessions.map(session =>
                    session.id === activeChatId
                        ? { ...session, messages: session.messages.map(msg => msg.id === botMessageId ? { ...msg, isStreaming: false } : msg) }
                        : session
                )
            );
        }
    };

    // Handle Enter key press
    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey && !isStreaming) {
            e.preventDefault();
            handleSend();
        }
    };

    // Function to delete a chat session
    const deleteChat = async (chatId, e) => {
        e.stopPropagation();

        const originalSessions = [...chatSessions];
        const sessionsAfterDeletion = originalSessions.filter(session => session.id !== chatId);

        // Optimistically update the UI for a faster user experience
        setChatSessions(sessionsAfterDeletion);

        // Adjust active chat if the deleted one was active
        if (activeChatId === chatId) {
            if (sessionsAfterDeletion.length > 0) {
                // Activate the next available chat (the new first one in the list)
                setActiveChatId(sessionsAfterDeletion[0].id);
            } else {
                // If no chats are left, create a new one
                handleNewChat();
            }
        }

        try {
            const response = await fetch(`http://localhost:8000/api/v1/delete/${chatId}`, {
                method: 'DELETE',
            });

            if (!response.ok) {
                // If the delete fails on the server, revert the UI change.
                console.error("Failed to delete chat session on the server.");
                setChatSessions(originalSessions);
                // Optionally, show a user-facing error message here
            }
        } catch (error) {
            console.error("Error connecting to the server to delete chat:", error);
            setChatSessions(originalSessions);
            // Optionally, show a user-facing error message here
        }
    };

    // Function to select a chat session
    const selectChat = (chatId) => {
        setActiveChatId(chatId);
        setMobileMenuOpen(false);
    };

    // Get the messages for the currently active chat
    const activeChatMessages = chatSessions.find(s => s.id === activeChatId)?.messages || [];
    const activeChat = chatSessions.find(s => s.id === activeChatId);

    return (
        <div className="flex h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 overflow-hidden font-inter">
            {/* Animated Background */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -inset-10 opacity-50">
                    <div className="absolute top-0 -left-4 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
                    <div className="absolute top-0 -right-4 w-72 h-72 bg-yellow-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
                    <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
                </div>
            </div>

            {/* Mobile Menu Overlay */}
            {mobileMenuOpen && (
                <div
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
                    onClick={() => setMobileMenuOpen(false)}
                ></div>
            )}

            {/* Sidebar */}
            <aside className={`
                ${sidebarCollapsed ? 'w-20' : 'w-80'}
                fixed lg:relative top-0 left-0 h-full z-50 lg:z-auto
                backdrop-blur-xl bg-white/10 border-r border-white/20 
                transition-all duration-300 ease-in-out flex flex-col
                ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
                overflow-hidden
            `}>
                <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-white/5 backdrop-blur-xl"></div>

                <div className="relative z-10 flex flex-col h-full min-w-0">
                    {/* Header */}
                    <header className="p-4 lg:p-6 border-b border-white/10 flex-shrink-0">
                        <div className="flex items-center justify-between">
                            {!sidebarCollapsed && (
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className="w-8 lg:w-10 h-8 lg:h-10 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0">
                                        <MessageCircle className="w-4 lg:w-6 h-4 lg:h-6 text-white" />
                                    </div>
                                    <h2 className="text-lg lg:text-xl font-bold text-white truncate">Chats</h2>
                                </div>
                            )}
                            <div className="flex items-center gap-2 flex-shrink-0">
                                {!sidebarCollapsed && (
                                    <button
                                        onClick={handleNewChat}
                                        className="group relative p-2 lg:p-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 transition-all duration-300 transform hover:scale-110 shadow-lg hover:shadow-purple-500/25"
                                    >
                                        <Plus className="w-4 lg:w-5 h-4 lg:h-5 text-white" />
                                        <div className="absolute inset-0 rounded-xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                    </button>
                                )}
                                {/* Desktop toggle button */}
                                <button
                                    onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                                    className="hidden lg:block p-2 lg:p-3 rounded-xl bg-white/10 hover:bg-white/20 transition-all duration-300"
                                >
                                    <ChevronLeft className={`w-4 lg:w-5 h-4 lg:h-5 text-white transition-transform duration-300 ${sidebarCollapsed ? 'rotate-180' : ''}`} />
                                </button>
                                {/* Mobile close button */}
                                <button
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="lg:hidden p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-all duration-300"
                                >
                                    <X className="w-5 h-5 text-white" />
                                </button>
                            </div>
                        </div>

                        {/* Collapsed state new chat button */}
                        {sidebarCollapsed && (
                            <div className="mt-4 flex justify-center">
                                <button
                                    onClick={handleNewChat}
                                    className="group relative p-2 lg:p-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 transition-all duration-300 transform hover:scale-110 shadow-lg hover:shadow-purple-500/25"
                                >
                                    <Plus className="w-4 lg:w-5 h-4 lg:h-5 text-white" />
                                    <div className="absolute inset-0 rounded-xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                </button>
                            </div>
                        )}
                    </header>

                    {/* Chat List */}
                    <div className="flex-1 overflow-y-auto p-3 lg:p-4 space-y-2 scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent">
                        {chatSessions.map((session, index) => (
                            <div
                                key={session.id}
                                onClick={() => selectChat(session.id)}
                                className={`group relative p-3 lg:p-4 rounded-2xl cursor-pointer transition-all duration-300 transform hover:scale-[1.02] ${activeChatId === session.id
                                        ? 'bg-gradient-to-r from-purple-500/30 to-pink-500/30 shadow-lg shadow-purple-500/20 border border-purple-500/30'
                                        : 'hover:bg-white/10 border border-transparent hover:border-white/20'
                                    }`}
                                style={{
                                    animationDelay: `${index * 100}ms`
                                }}
                            >
                                {sidebarCollapsed ? (
                                    <div className="flex justify-center">
                                        <div className="w-6 lg:w-8 h-6 lg:h-8 rounded-lg bg-gradient-to-r from-purple-400 to-pink-400 flex items-center justify-center text-white font-bold text-xs lg:text-sm">
                                            {session.title.charAt(0).toUpperCase()}
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <div className="flex items-start gap-3 pr-8">
                                            <div className="w-6 lg:w-8 h-6 lg:h-8 rounded-lg bg-gradient-to-r from-purple-400 to-pink-400 flex items-center justify-center text-white font-bold text-xs lg:text-sm flex-shrink-0">
                                                {session.title.charAt(0).toUpperCase()}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-white font-medium truncate text-sm lg:text-base">{session.title}</p>
                                                <p className="text-white/60 text-xs lg:text-sm">
                                                    {session.messages.length} messages
                                                </p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={(e) => deleteChat(session.id, e)}
                                            className="absolute top-2 right-2 p-1.5 lg:p-2 rounded-lg bg-red-500/20 hover:bg-red-500/40 text-red-400 hover:text-red-300 opacity-0 group-hover:opacity-100 transition-all duration-300"
                                        >
                                            <Trash2 className="w-3 lg:w-4 h-3 lg:h-4" />
                                        </button>
                                    </>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </aside>

            {/* Main Chat Area */}
            <div className="flex flex-col flex-1 relative w-full lg:w-auto min-w-0">
                <div className="absolute inset-0 backdrop-blur-sm bg-white/5"></div>

                <div className="relative z-10 flex flex-col h-full min-w-0">
                    {/* Header */}
                    <header className="backdrop-blur-xl bg-white/10 border-b border-white/20 p-4 lg:p-6 flex-shrink-0">
                        <div className="flex items-center justify-between lg:justify-center">
                            <button
                                onClick={() => setMobileMenuOpen(true)}
                                className="lg:hidden p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-all duration-300"
                            >
                                <Menu className="w-6 h-6 text-white" />
                            </button>

                            <div className="flex items-center gap-3 lg:gap-4 min-w-0">
                                <div className="w-10 lg:w-12 h-10 lg:h-12 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center shadow-lg flex-shrink-0">
                                    <Sparkles className="w-5 lg:w-7 h-5 lg:h-7 text-white animate-pulse" />
                                </div>
                                <div className="min-w-0">
                                    <h1 className="text-xl lg:text-3xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent truncate">
                                        AI Assistant
                                    </h1>
                                    <p className="text-white/60 text-xs lg:text-sm truncate">
                                        {activeChat?.title || 'Select a chat to start'}
                                    </p>
                                </div>
                            </div>

                            <div className="w-10 lg:hidden"></div>
                        </div>
                    </header>

                    {/* Messages */}
                    <main className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-4 lg:space-y-6 scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent">
                        {activeChatMessages.length === 0 && !isLoading ? (
                            <div className="flex flex-col items-center justify-center h-full text-center px-4">
                                <div className="w-16 lg:w-24 h-16 lg:h-24 rounded-3xl bg-gradient-to-r from-purple-500/20 to-pink-500/20 flex items-center justify-center mb-4 lg:mb-6 animate-bounce">
                                    <MessageCircle className="w-8 lg:w-12 h-8 lg:h-12 text-purple-400" />
                                </div>
                                <h3 className="text-xl lg:text-2xl font-bold text-white mb-2">Start a conversation</h3>
                                <p className="text-white/60 max-w-md text-sm lg:text-base">
                                    Send a message to begin chatting with your AI assistant. Ask questions, get help, or just have a friendly conversation!
                                </p>
                            </div>
                        ) : (
                            activeChatMessages.map((msg, index) => (
                                <div
                                    key={msg.id}
                                    className={`flex items-end gap-3 lg:gap-4 animate-fadeIn ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                                    style={{ animationDelay: `${index * 50}ms` }}
                                >
                                    {msg.sender === 'bot' && (
                                        <div className="w-8 lg:w-10 h-8 lg:h-10 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0 shadow-lg">
                                            <Bot className="w-4 lg:w-6 h-4 lg:h-6 text-white" />
                                        </div>
                                    )}
                                    <div className={`group relative max-w-xs sm:max-w-sm md:max-w-md lg:max-w-xl px-4 lg:px-6 py-3 lg:py-4 rounded-3xl shadow-lg backdrop-blur-xl transition-all duration-300 hover:scale-[1.02] ${msg.sender === 'user'
                                            ? 'bg-gradient-to-r from-purple-500/90 to-pink-500/90 text-white rounded-br-md shadow-purple-500/25'
                                            : 'bg-white/10 text-white border border-white/20 rounded-bl-md hover:bg-white/15'
                                        }`}>
                                        <p className="text-sm lg:text-base leading-relaxed whitespace-pre-wrap">
                                            {msg.text}
                                            {msg.isStreaming && (
                                                <span className="animate-pulse">▍</span>
                                            )}
                                        </p>
                                        {/* MODIFICATION HERE: Display the formatted timestamp */}
                                        {msg.createdAt && !msg.isStreaming && (
                                            <p className={`text-right text-xs mt-2 ${msg.sender === 'user' ? 'text-white/80' : 'text-white/60'}`}>
                                                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                        )}
                                        <div className="absolute inset-0 rounded-3xl bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                                    </div>
                                    {msg.sender === 'user' && (
                                        <div className="w-8 lg:w-10 h-8 lg:h-10 rounded-2xl bg-gradient-to-r from-slate-600 to-slate-700 flex items-center justify-center flex-shrink-0 shadow-lg">
                                            <User className="w-4 lg:w-6 h-4 lg:h-6 text-white" />
                                        </div>
                                    )}
                                </div>
                            ))
                        )}

                        {isLoading && activeChatMessages.length === 0 && (
                            <div className="flex justify-start items-end gap-3 lg:gap-4 animate-fadeIn">
                                <div className="w-8 lg:w-10 h-8 lg:h-10 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center shadow-lg">
                                    <Bot className="w-4 lg:w-6 h-4 lg:h-6 text-white" />
                                </div>
                                <div className="max-w-xs px-4 lg:px-6 py-3 lg:py-4 rounded-3xl rounded-bl-md bg-white/10 backdrop-blur-xl border border-white/20">
                                    <div className="flex items-center justify-center space-x-2">
                                        <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                                        <div className="w-2 h-2 bg-pink-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                                        <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"></div>
                                    </div>
                                    <p className="text-white/70 text-sm mt-2">Loading history...</p>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </main>

                    {/* Input Area */}
                    <footer className="backdrop-blur-xl bg-white/10 border-t border-white/20 p-4 lg:p-6 flex-shrink-0">
                        <div className="max-w-4xl mx-auto">
                            <div className="relative flex items-center gap-2 lg:gap-4">
                                <div className="flex-1 relative">
                                    <textarea
                                        value={input}
                                        onChange={(e) => setInput(e.target.value)}
                                        onKeyPress={handleKeyPress}
                                        placeholder={activeChatId ? (isStreaming ? "Bot is typing..." : "Type your message...") : "Start a new chat to begin"}
                                        rows={1}
                                        className="w-full bg-white/10 backdrop-blur-xl border-2 border-white/20 focus:border-purple-500/50 rounded-2xl py-3 lg:py-4 px-4 lg:px-6 text-white placeholder-white/50 focus:outline-none transition-all duration-300 resize-none scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent text-sm lg:text-base"
                                        style={{ minHeight: '52px', maxHeight: '200px' }}
                                        disabled={isStreaming || !activeChatId}
                                    />
                                    <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-500/20 to-pink-500/20 opacity-0 focus-within:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                                </div>
                                <button
                                    onClick={handleSend}
                                    disabled={isStreaming || !activeChatId || input.trim() === ''}
                                    className="group relative p-3 lg:p-4 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed text-white font-bold focus:outline-none focus:ring-4 focus:ring-purple-500/30 transition-all duration-300 transform hover:scale-110 disabled:hover:scale-100 shadow-lg hover:shadow-purple-500/25 flex-shrink-0"
                                >
                                    <Send className="w-5 lg:w-6 h-5 lg:h-6" />
                                    <div className="absolute inset-0 rounded-2xl bg-white/20 opacity-0 group-hover:opacity-100 group-disabled:opacity-0 transition-opacity duration-300"></div>
                                </button>
                            </div>
                        </div>
                    </footer>
                </div>
            </div>

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap');
                .font-inter { font-family: 'Inter', sans-serif; }
                @keyframes blob {
                    0% { transform: translate(0px, 0px) scale(1); }
                    33% { transform: translate(30px, -50px) scale(1.1); }
                    66% { transform: translate(-20px, 20px) scale(0.9); }
                    100% { transform: translate(0px, 0px) scale(1); }
                }
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-blob { animation: blob 7s infinite; }
                .animation-delay-2000 { animation-delay: 2s; }
                .animation-delay-4000 { animation-delay: 4s; }
                .animate-fadeIn { animation: fadeIn 0.5s ease-out forwards; }
                .scrollbar-thin { scrollbar-width: thin; scrollbar-color: rgba(255, 255, 255, 0.2) transparent; }
                .scrollbar-thin::-webkit-scrollbar { width: 6px; }
                .scrollbar-thin::-webkit-scrollbar-track { background: transparent; }
                .scrollbar-thin::-webkit-scrollbar-thumb { background-color: rgba(255, 255, 255, 0.2); border-radius: 20px; border: 3px solid transparent; }
            `}</style>
        </div>
    );
}