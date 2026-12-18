using ReelNotes.Api.Models;
using ReelNotes.Api.Services;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton(serviceProvider =>
{
    var environment = serviceProvider.GetRequiredService<IWebHostEnvironment>();
    var filePath = Path.Combine(environment.ContentRootPath, "data", "films.json");
    return new FilmStore(filePath);
});

var app = builder.Build();
var store = app.Services.GetRequiredService<FilmStore>();
await store.InitializeAsync();

app.MapGet("/api/films", () => store.GetAllAsync());

app.MapPost("/api/films", async (Film film) =>
{
    var validationError = Validate(film);
    if (validationError is not null)
    {
        return Results.BadRequest(validationError);
    }

    var created = await store.CreateAsync(film);
    return created is null
        ? Results.Conflict("A film with this ID already exists.")
        : Results.Created($"/api/films/{created.Id}", created);
});

app.MapPut("/api/films/{id}", async (string id, Film film) =>
{
    var validationError = Validate(film);
    if (validationError is not null)
    {
        return Results.BadRequest(validationError);
    }

    if (film.Id != id)
    {
        return Results.BadRequest("The route ID must match the film ID.");
    }

    var updated = await store.UpdateAsync(id, film);
    return updated is null ? Results.NotFound() : Results.Ok(updated);
});

app.MapDelete("/api/films/{id}", async (string id) =>
    await store.DeleteAsync(id) ? Results.NoContent() : Results.NotFound());

app.Run();

static string? Validate(Film film)
{
    if (string.IsNullOrWhiteSpace(film.Id) || string.IsNullOrWhiteSpace(film.Title))
    {
        return "Film ID and title are required.";
    }

    if (film.Duration < 1 || film.Rating is < 0 or > 5)
    {
        return "Duration must be positive and rating must be between 0 and 5.";
    }

    if (film.Genres is null || film.Review is null || film.Poster is null || film.Color is null)
    {
        return "Film genres, review, poster, and color must be provided.";
    }

    return null;
}
