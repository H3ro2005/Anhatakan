namespace ReelNotes.Api.Models;

public sealed record Film(
    string Id,
    string Title,
    int? Year,
    string[] Genres,
    int Duration,
    bool Watched,
    int Rating,
    string Review,
    string Poster,
    string Color);
