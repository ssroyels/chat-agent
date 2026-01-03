import  { useEffect, useState, useContext, useRef } from "react";
import axios from "../config/axios";
import { useLocation } from "react-router-dom";
import {
  initializeSocket,
  recieveMessage,
  sendMessage,
} from "../config/socket";
import { UserContext } from "../context/user.context";

const Project = () => {
  const location = useLocation();
  const { user } = useContext(UserContext);

  const [project, setProject] = useState(location.state?.project || null);
  const [users, setUsers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");

  const [isSidePanelOpen, setIsSidePanelOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUserIds, setSelectedUserIds] = useState(new Set());

  const [fileTree, setFileTree] = useState({});
  const [openFile, setOpenFile] = useState([]);
  const [currentFile, setCurrentFile] = useState(null);

  const messageBoxRef = useRef(null);

  /* -------------------------------------------------------------------------- */
  /* INITIAL FILE SETUP (RUN ONCE) */
  /* -------------------------------------------------------------------------- */
  useEffect(() => {
    const initialFiles = {
      "App.js": {
        content: `console.log("Hello Project");`,
      },
      "package.json": {
        content: `{ "name": "project", "version": "1.0.0" }`,
      },
    };

    setFileTree(initialFiles);
    setOpenFile(Object.keys(initialFiles));
    setCurrentFile("App.js");
  }, []);

  /* -------------------------------------------------------------------------- */
  /* SOCKET + API */
  /* -------------------------------------------------------------------------- */
  useEffect(() => {
    if (!project?._id) return;

    initializeSocket(project._id);

    const handler = (data) => {
      setMessages((prev) => [...prev, data]);
    };

    recieveMessage("project-message", handler);

    axios
      .get(`/projects/get-project/${project._id}`)
      .then((res) => setProject(res.data.project))
      .catch(console.error);

    axios
      .get("/users/all")
      .then((res) => setUsers(res.data.users))
      .catch(console.error);

    return () => {
      recieveMessage("project-message", null);
    };
  }, [project?._id]);

  /* -------------------------------------------------------------------------- */
  /* AUTO SCROLL */
  /* -------------------------------------------------------------------------- */
  useEffect(() => {
    if (messageBoxRef.current) {
      messageBoxRef.current.scrollTop =
        messageBoxRef.current.scrollHeight;
    }
  }, [messages]);

  /* -------------------------------------------------------------------------- */
  /* HANDLERS */
  /* -------------------------------------------------------------------------- */
  const send = () => {
    if (!message.trim()) return;

    const msgObj = { sender: user, message };
    sendMessage("project-message", msgObj);
    setMessages((prev) => [...prev, msgObj]);
    setMessage("");
  };

  const handleUserClick = (id) => {
    setSelectedUserIds((prev) => {
      const s = new Set(prev);
      s.has(id) ? s.delete(id) : s.add(id);
      return s;
    });
  };

  const addCollaborators = () => {
    axios
      .put("/projects/add-user", {
        projectId: project._id,
        users: Array.from(selectedUserIds),
      })
      .then(() => setIsModalOpen(false))
      .catch(console.error);
  };

  const closeTab = (file) => {
    setOpenFile((prev) => prev.filter((f) => f !== file));
    if (currentFile === file) {
      setCurrentFile(openFile[0] || null);
    }
  };

  /* -------------------------------------------------------------------------- */
  /* RENDER */
  /* -------------------------------------------------------------------------- */
  return (
    <main className="h-screen w-screen flex">

      {/* CHAT PANEL */}
      <section className="w-96 bg-slate-300 flex flex-col">
        <header className="flex justify-between p-4 bg-slate-100">
          <button onClick={() => setIsModalOpen(true)}>
            ➕ Add collaborator
          </button>
          <button onClick={() => setIsSidePanelOpen(!isSidePanelOpen)}>
            👥
          </button>
        </header>

        <div
          ref={messageBoxRef}
          className="flex-grow p-2 bg-white overflow-y-auto space-y-2"
        >
          {messages.map((msg, i) => {
            const isSelf = msg.sender?._id === user._id;
            return (
              <div
                key={i}
                className={`p-2 rounded max-w-xs ${
                  isSelf
                    ? "ml-auto bg-blue-100"
                    : "mr-auto bg-slate-100"
                }`}
              >
                <small className="text-xs">
                  {msg.sender?.email || "AI"}
                </small>
                <p className="text-sm">{msg.message}</p>
              </div>
            );
          })}
        </div>

        <div className="flex p-2 border-t bg-gray-50">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && send()}
            rows={2}
            className="flex-grow resize-none rounded border p-2"
            placeholder="Type message..."
          />
          <button
            onClick={send}
            className="ml-2 bg-slate-900 text-white px-4 rounded"
          >
            Send
          </button>
        </div>
      </section>

      {/* EDITOR PANEL */}
      <section className="flex-grow flex flex-col">
        <div className="flex gap-2 p-2 bg-slate-100 border-b">
          {openFile.map((file) => (
            <div key={file} className="flex items-center gap-1">
              <button
                onClick={() => setCurrentFile(file)}
                className={`px-3 py-1 rounded ${
                  currentFile === file
                    ? "bg-blue-600 text-white"
                    : "bg-slate-300"
                }`}
              >
                {file}
              </button>
              <button
                onClick={() => closeTab(file)}
                className="text-red-600"
              >
                ✕
              </button>
            </div>
          ))}
        </div>

        <textarea
          value={fileTree[currentFile]?.content || ""}
          onChange={(e) =>
            setFileTree({
              ...fileTree,
              [currentFile]: { content: e.target.value },
            })
          }
          className="flex-grow p-4 outline-none"
        />
      </section>

      {/* ADD USER MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center">
          <div className="bg-white p-6 rounded w-96">
            <h2 className="mb-4 text-lg">Add Collaborators</h2>
            {users.map((u) => (
              <div
                key={u._id}
                onClick={() => handleUserClick(u._id)}
                className={`p-2 cursor-pointer rounded ${
                  selectedUserIds.has(u._id)
                    ? "bg-slate-200"
                    : "hover:bg-slate-100"
                }`}
              >
                {u.name}
              </div>
            ))}
            <button
              onClick={addCollaborators}
              className="mt-4 w-full bg-blue-600 text-white py-2 rounded"
            >
              Add Selected
            </button>
          </div>
        </div>
      )}
    </main>
  );
};

export default Project;
