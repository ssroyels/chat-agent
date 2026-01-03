import { useEffect, useState } from "react";
import axiosInstance from "../config/axios";
import { useNavigate } from "react-router-dom";
import image from "../assets/chat.gif";

const Home = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [projects, setProjects] = useState([]);

  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState(null);

  const navigate = useNavigate();

  /* -------------------------------------------------------------------------- */
  /* FETCH PROJECTS */
  /* -------------------------------------------------------------------------- */
  useEffect(() => {
    axiosInstance
      .get("/projects/all")
      .then((res) => {
        setProjects(res.data.projects || []);
        setError(null);
      })
      .catch(() => {
        setError("Failed to load projects");
      })
      .finally(() => setLoading(false));
  }, []);

  /* -------------------------------------------------------------------------- */
  /* CREATE PROJECT */
  /* -------------------------------------------------------------------------- */
  const createProject = async (e) => {
    e.preventDefault();
    if (!projectName.trim()) return;

    setCreating(true);

    try {
      const res = await axiosInstance.post("/projects/create", {
        name: projectName.trim(),
      });

      // ✅ instant UI update (no reload)
      setProjects((prev) => [res.data.project, ...prev]);

      setProjectName("");
      setIsModalOpen(false);
    } catch (err) {
      console.log(err)
      alert("Failed to create project");
    } finally {
      setCreating(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-100">

      {/* HEADER */}
      <div className="bg-white shadow-md py-6 px-4 md:px-10 flex flex-col md:flex-row items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Welcome to DevBoard
          </h1>
          <p className="text-sm text-gray-500">
            Manage your collaborative coding projects
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="mt-4 md:mt-0 bg-blue-600 text-white px-5 py-2 rounded-md flex items-center gap-2 hover:bg-blue-700"
        >
          <i className="ri-add-line text-lg"></i>
          New Project
        </button>
      </div>

      {/* ILLUSTRATION */}
      <div className="flex justify-center my-6 px-4">
        <img
          src={image}
          alt="Team collaboration"
          className="w-full max-w-xl rounded-md shadow-md"
        />
      </div>

      {/* PROJECT LIST */}
      <section className="px-4 md:px-10 pb-10">
        <h2 className="text-lg font-semibold mb-4 text-gray-700">
          Your Projects
        </h2>

        {/* LOADING */}
        {loading && (
          <p className="text-gray-500">Loading projects...</p>
        )}

        {/* ERROR */}
        {error && (
          <p className="text-red-500">{error}</p>
        )}

        {/* EMPTY STATE */}
        {!loading && projects.length === 0 && (
          <div className="text-gray-500">
            No projects yet. Click <b>New Project</b> to get started 🚀
          </div>
        )}

        {/* GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {projects.map((proj) => (
            <div
              key={proj._id}
              onClick={() =>
                navigate("/project", { state: { project: proj } })
              }
              className="bg-white p-4 rounded-lg shadow hover:shadow-lg transition cursor-pointer"
            >
              <h3 className="text-lg font-bold text-slate-800 mb-1 truncate">
                {proj.name}
              </h3>
              <p className="text-sm text-gray-500">
                <i className="ri-user-3-line mr-1"></i>
                {proj.users.length} Collaborator
                {proj.users.length !== 1 ? "s" : ""}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CREATE PROJECT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-md w-11/12 max-w-md p-6">
            <h2 className="text-xl font-semibold mb-4">
              Create New Project
            </h2>

            <form onSubmit={createProject}>
              <div className="mb-4">
                <label className="block text-sm mb-1">
                  Project Name
                </label>
                <input
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  required
                  className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-gray-300 rounded"
                  disabled={creating}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-4 py-2 bg-blue-600 text-white rounded"
                >
                  {creating ? "Creating..." : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
};

export default Home;
