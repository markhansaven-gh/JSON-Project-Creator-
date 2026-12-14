

using System.ComponentModel.DataAnnotations;

namespace JSONGUI.Server.Models
{

    public class Project
    {
        
        public static class ProjectCategories
        {
            public const string DesignAndProgramming = "DesignAndProgramming";
            public const string ArtAndAnimation = "ArtAndAnimation";
            public const string Music = "Music";

        }

        public static class ProjectTypes
        {

            // Design and Programming
            public const string FullStack = "FullStackApplication";
            public const string BackEnd = "BackEnd";
            public const string FrontEnd = "FrontEnd";
            public const string DatabaseAdministration = "DatabaseAdministration";

            // Art and Animation
            public const string AnimationProject = "AnimationProject";
            public const string CharacterArt = "CharacterArt";
            public const string WorldDesign = "WorldDesign";

            // Music
            public const string MusicComposition = "MusicComposition";
            public const string Orchestration = "Orchestration";
            public const string MusicProduction = "MusicProduction";

        }

        [Key]
        public int Id { get; set; }
        [Required,MaxLength(255)]
        public string ProjectCategory { get; set; } = ProjectCategories.DesignAndProgramming;
        [Required,MaxLength(255)]
        public string ProjectType { get; set; } = ProjectTypes.FullStack;
        [Required,MaxLength(255)]
        public string Name { get; set; } = String.Empty;
        [Required,MaxLength(255)]
        public string ShortSynopsis { get; set; } = String.Empty;
        [Required,MaxLength(255)]
        public string Description { get; set; } = String.Empty;

        public bool HasValidClassification()
        {
            return ProjectCategory switch
            {
                ProjectCategories.DesignAndProgramming => ProjectType is
                    ProjectTypes.FullStack or
                    ProjectTypes.BackEnd or
                    ProjectTypes.FrontEnd or
                    ProjectTypes.DatabaseAdministration,
                ProjectCategories.ArtAndAnimation => ProjectType is
                    ProjectTypes.AnimationProject or
                    ProjectTypes.CharacterArt or
                    ProjectTypes.WorldDesign,
                ProjectCategories.Music => ProjectType is
                    ProjectTypes.MusicComposition or
                    ProjectTypes.Orchestration or
                    ProjectTypes.MusicProduction,
                _ => false
            };
        }

    }

}
