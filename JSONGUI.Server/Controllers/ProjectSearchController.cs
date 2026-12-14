using JSONGUI.Server.Models;
using JSONGUI.Server.Services;
using Microsoft.AspNetCore.Mvc;

namespace JSONGUI.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProjectSearchController : ControllerBase
{
    private readonly JSONHandlerService _jsonHandlerService;

    public ProjectSearchController(JSONHandlerService jsonHandlerService)
    {
        _jsonHandlerService = jsonHandlerService;
    }

    [HttpGet]
    public IActionResult Search([FromQuery] string query)
    {
        string searchTerm = query?.Trim() ?? String.Empty;
        if (searchTerm.Length == 0)
        {
            return Ok(Array.Empty<Project>());
        }

        string[] terms = searchTerm.Split(
            ' ',
            StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries
        );

        var matches = _jsonHandlerService.GetAllProjects()
            .Select(project => new
            {
                Project = project,
                Score = GetSearchScore(project, searchTerm, terms)
            })
            .Where(result => result.Score > 0)
            .OrderByDescending(result => result.Score)
            .ThenBy(result => result.Project.Name)
            .Select(result => result.Project)
            .ToList();

        return Ok(matches);
    }

    private static int GetSearchScore(Project project, string fullQuery, string[] terms)
    {
        string[] fields =
        [
            project.Name,
            project.ShortSynopsis,
            project.Description,
            project.ProjectCategory,
            project.ProjectType
        ];

        if (!terms.All(term => fields.Any(field =>
            field.Contains(term, StringComparison.OrdinalIgnoreCase))))
        {
            return 0;
        }

        int score = 1;
        if (project.Name.Equals(fullQuery, StringComparison.OrdinalIgnoreCase)) score += 100;
        else if (project.Name.StartsWith(fullQuery, StringComparison.OrdinalIgnoreCase)) score += 70;
        else if (project.Name.Contains(fullQuery, StringComparison.OrdinalIgnoreCase)) score += 50;

        score += terms.Count(term => project.Name.Contains(term, StringComparison.OrdinalIgnoreCase)) * 10;
        score += terms.Count(term => project.ShortSynopsis.Contains(term, StringComparison.OrdinalIgnoreCase)) * 5;
        score += terms.Count(term => project.Description.Contains(term, StringComparison.OrdinalIgnoreCase)) * 2;
        return score;
    }
}
