using JSONGUI.Server.Models;
using JSONGUI.Server.Services;
using Microsoft.AspNetCore.Mvc;


namespace JSONGUI.Server.Controllers
{
    
    [ApiController]
    [Route("api/[controller]")]
    public class JSONHandlerController : Controller
    {
        
        private readonly JSONHandlerService _jsonHandlerService;

        public JSONHandlerController(JSONHandlerService jsonHandlerService)
        {
            _jsonHandlerService = jsonHandlerService;
        }

        [HttpPost]
        public IActionResult Create([FromBody] Project newProject)
        {
            if (newProject.Id != 0)
            {
                return BadRequest("Do not provide an ID; the server will assign one automatically.");
            }
            if (!newProject.HasValidClassification())
            {
                return BadRequest("The project type does not match the selected category.");
            }

            List<Project> projects = _jsonHandlerService.GetAllProjects();
            
            newProject.Id = projects.Count > 0 ? projects.Max(p => p.Id) + 1 : 1;

            projects.Add(newProject);
            _jsonHandlerService.SaveProjects(projects);
            
            return CreatedAtAction(nameof(ReadOne), new { id = newProject.Id }, newProject);
        }

        // Read
        [HttpGet("{id}")]
        public IActionResult ReadOne(int id)
        {
            List<Project> projects = _jsonHandlerService.GetAllProjects();

            Project? foundProject = projects.FirstOrDefault(p => p.Id == id);

            if (foundProject == null)
            {
                return NotFound();
            }

            return Ok(foundProject);
        }

        [HttpGet]
        public IActionResult ReadAll()
        {
            List<Project> projects = _jsonHandlerService.GetAllProjects();

            return Ok(projects);
        }

        // Update
        [HttpPut("{id}")]
        public IActionResult Update(int id, [FromBody] Project updatedProjectData)
        {
            if (!updatedProjectData.HasValidClassification())
            {
                return BadRequest("The project type does not match the selected category.");
            }

            List<Project> allProjects = _jsonHandlerService.GetAllProjects();

            Project? projectToUpdate = allProjects.FirstOrDefault(p => p.Id == id);

            if (projectToUpdate == null)
            {
                return NotFound();
            }

            projectToUpdate.ProjectCategory = updatedProjectData.ProjectCategory;
            projectToUpdate.ProjectType     = updatedProjectData.ProjectType;
            projectToUpdate.Name            = updatedProjectData.Name;
            projectToUpdate.ShortSynopsis   = updatedProjectData.ShortSynopsis;
            projectToUpdate.Description     = updatedProjectData.Description;

            _jsonHandlerService.SaveProjects(allProjects);

            return Ok(projectToUpdate);
        }


        // Delete
        [HttpDelete("{id}")]
        public IActionResult Delete(int id)
        {
            if (id < 1)
            {
                return BadRequest("The root project is protected and cannot be deleted.");
            }

            List<Project> allProjects = _jsonHandlerService.GetAllProjects();

            Project? projectToDelete = allProjects.FirstOrDefault(p => p.Id == id);

            if (projectToDelete == null)
            {
                return NotFound();
            }

            allProjects.Remove(projectToDelete);

            _jsonHandlerService.SaveProjects(allProjects);

            return Ok(projectToDelete);
        }

    }

}
