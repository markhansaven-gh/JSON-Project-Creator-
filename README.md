
# JSON Project Creator

'JSON Project Creator' is a simple ASP.NET Core app, that helped me to further learn the ASP.NET Core backend with Angular frontend stack. 

This project just saves the json file to the server, it doesn't use a database
but the JSONHandlerController performs the CRUD operations on the local json file. ProjectSearchController allows you to search through your projects.

You can also export all of your projects to JSON.


# How To Run

Open two terminals to run it. In the first one, run `cd JSONGUI.Server && dotnet run --launch-profile http`. In the second one, run `cd JSONGUI.Client && npm install && npm start`. Then open `http://localhost:4200`.

Your changes are saved in `JSONGUI.Server/Data/data.json`. Project zero is protected, so it cannot be deleted.
