using JSONGUI.Server.Models;
using System.Text.Json;

namespace JSONGUI.Server.Services
{

    public class JSONHandlerService
    {
        private readonly string _filePath;
        private readonly object _fileLock = new();

        public JSONHandlerService(IWebHostEnvironment environment)
        {
            _filePath = Path.Combine(environment.ContentRootPath, "Data", "data.json");
            Directory.CreateDirectory(Path.GetDirectoryName(_filePath)!);
        }


        // This uses 'lock' here so that we don't have a race condition.
        // That is, only one request can read or write the JSON file at a time.
        // Other requests must wait until the current file operation is finished.
        public string GetData()
        {
            lock (_fileLock)
            {
                if (!File.Exists(_filePath)) return "[]";
                return File.ReadAllText(_filePath);
            }
        }

        public void SaveData(string jsonContent)
        {
            lock (_fileLock)
            {
                var temporaryPath = _filePath + ".tmp";
                File.WriteAllText(temporaryPath, jsonContent, System.Text.Encoding.UTF8);
                File.Move(temporaryPath, _filePath, true);
            }
        }

        public List<Project> GetAllProjects()
        {
            string content = GetData();
            return JsonSerializer.Deserialize<List<Project>>(content) ?? new List<Project>();
        }

        public void SaveProjects(List<Project> projects)
        {
            string? json = JsonSerializer.Serialize(projects, new JsonSerializerOptions { WriteIndented = true });
            SaveData(json);
        }

        public bool IsInitialized()
        {
            if (!File.Exists(_filePath)) return false;
            
            var data        = GetData();
            var projects    = JsonSerializer.Deserialize<List<Project>>(data);
            
            return projects != null && projects.Count > 0;
        }

        public void InitializeDatabase()
        {
            var rootProject = new Project()
            {
                Id                  = 0,
                ProjectCategory     = Project.ProjectCategories.DesignAndProgramming,
                ProjectType         = Project.ProjectTypes.FullStack,
                Name                = "ROOTNAME",
                ShortSynopsis       = "This is the Root Project, do not use this at 0.",
                Description         = "This is the long description for the Root Project."
            };

            var projects = new List<Project> { rootProject };
            
            // Save the entire list
            var json = JsonSerializer.Serialize(projects, new JsonSerializerOptions { WriteIndented = true });
            SaveData(json);
        }
    }

}
