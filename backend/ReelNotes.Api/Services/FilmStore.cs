using System.Text.Json;
using ReelNotes.Api.Models;

namespace ReelNotes.Api.Services;

public sealed class FilmStore(string filePath)
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web)
    {
        WriteIndented = true,
    };

    private readonly SemaphoreSlim _mutex = new(1, 1);
    private List<Film> _films = [];

    public async Task InitializeAsync()
    {
        await _mutex.WaitAsync();
        try
        {
            if (File.Exists(filePath))
            {
                var json = await File.ReadAllTextAsync(filePath);
                _films = JsonSerializer.Deserialize<List<Film>>(json, JsonOptions) ?? [];
                return;
            }

            var seedFilms = SeedFilms.Create();
            await PersistAsync(seedFilms);
            _films = seedFilms;
        }
        finally
        {
            _mutex.Release();
        }
    }

    public async Task<IReadOnlyList<Film>> GetAllAsync()
    {
        await _mutex.WaitAsync();
        try
        {
            return _films.ToArray();
        }
        finally
        {
            _mutex.Release();
        }
    }

    public async Task<Film?> CreateAsync(Film film)
    {
        await _mutex.WaitAsync();
        try
        {
            if (_films.Any(existing => existing.Id == film.Id))
            {
                return null;
            }

            var nextFilms = new List<Film>(_films);
            nextFilms.Insert(0, film);
            await PersistAsync(nextFilms);
            _films = nextFilms;
            return film;
        }
        finally
        {
            _mutex.Release();
        }
    }

    public async Task<Film?> UpdateAsync(string id, Film film)
    {
        await _mutex.WaitAsync();
        try
        {
            var index = _films.FindIndex(existing => existing.Id == id);
            if (index < 0)
            {
                return null;
            }

            var nextFilms = new List<Film>(_films) { [index] = film };
            await PersistAsync(nextFilms);
            _films = nextFilms;
            return film;
        }
        finally
        {
            _mutex.Release();
        }
    }

    public async Task<bool> DeleteAsync(string id)
    {
        await _mutex.WaitAsync();
        try
        {
            var nextFilms = _films.Where(film => film.Id != id).ToList();
            if (nextFilms.Count != _films.Count)
            {
                await PersistAsync(nextFilms);
                _films = nextFilms;
                return true;
            }

            return false;
        }
        finally
        {
            _mutex.Release();
        }
    }

    private async Task PersistAsync(List<Film> films)
    {
        var directory = Path.GetDirectoryName(filePath)
            ?? throw new InvalidOperationException("The film data file must have a parent directory.");
        Directory.CreateDirectory(directory);

        var temporaryPath = $"{filePath}.tmp";
        await File.WriteAllTextAsync(temporaryPath, JsonSerializer.Serialize(films, JsonOptions));
        File.Move(temporaryPath, filePath, overwrite: true);
    }
}

internal static class SeedFilms
{
    public static List<Film> Create() =>
    [
        new("past-lives", "Past Lives", 2023, ["Romance", "Drama"], 105, true, 5,
            "A quietly devastating story about timing, memory, and the lives we imagine for ourselves.",
            "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=700&q=85", "poster-rose"),
        new("everything-everywhere", "Everything Everywhere All at Once", 2022, ["Sci-Fi", "Adventure"], 139, true, 4,
            "A wonderfully chaotic reminder that kindness matters in every universe.",
            "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=700&q=85", "poster-violet"),
        new("perfect-days", "Perfect Days", 2023, ["Drama"], 124, true, 5,
            "An invitation to notice the small, beautiful rituals hiding inside an ordinary day.",
            "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=700&q=85", "poster-gold"),
        new("the-grand-budapest-hotel", "The Grand Budapest Hotel", 2014, ["Comedy", "Adventure"], 99, false, 0,
            "", "https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=700&q=85", "poster-pink"),
        new("moonlight", "Moonlight", 2016, ["Drama"], 111, false, 0,
            "", "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=700&q=85", "poster-blue"),
        new("spirited-away", "Spirited Away", 2001, ["Animation", "Fantasy"], 125, true, 5,
            "A whole world that feels like a half-remembered dream. Still magical every time.",
            "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=700&q=85", "poster-teal"),
    ];
}
