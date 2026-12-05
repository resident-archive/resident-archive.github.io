let o = {
    loadData: () => {
        $.getJSON(
            // Generated in
            // https://github.com/resident-archive/core/blob/master/functions/to-spotify/ra_sync/store.py
            "https://s3-eu-west-1.amazonaws.com/resident-archive/ra-stats.json",
            (json) => {
            // Embed Spotify track
            const spotifyId = json['spotify_last_uri'].replace('spotify:track:', '');
            document.getElementById("last-song").src = "https://open.spotify.com/embed/track/" + spotifyId;
            if (json['spotify_last_name']) {
                // 'Artist, Artist - Title' (sync.py); titles can contain ' - ', artists don't
                const full = json['spotify_last_name'];
                const cut = full.indexOf(' - ');
                const name = document.getElementById("last-song-name");
                name.textContent = cut > 0 ? full.slice(cut + 3) : full;
                name.href = "https://open.spotify.com/track/" + spotifyId;
                document.getElementById("last-song-artists").textContent = cut > 0 ? full.slice(0, cut) : '';
            }

            // Numbers
            document.getElementById("total-ra-songs").innerHTML = json['total_ra_songs'].toLocaleString();
            document.getElementById("total-spotify-songs").innerHTML = json['total_spotify_songs'].toLocaleString();
            document.getElementById("total-playlists").innerHTML = json['total_playlists'];
            document.getElementById("ratio-ra-spotify").innerHTML = parseFloat(json['ratio_ra_spotify']).toFixed(2);
            if (json['spotify_followers']) {
                document.getElementById("spotify-followers").innerHTML = json['spotify_followers'].toLocaleString();
            }

            // Time
            const timeAgo = moment.unix(json['spotify_last_find_time']).fromNow();
            document.getElementById("spotify-last-find-time").innerHTML = timeAgo;

            // Update meta description
            document.head.querySelector("[name~=description][content]").content += `
                ${Math.floor(json['total_spotify_songs'] / 1000)}k songs in ${json['total_playlists']} playlists.`;
            }
        );
    }
}

$(function() {
    o.loadData();
    $.getJSON("https://api.github.com/repos/resident-archive/core", (json) => {
        document.getElementById("github-stars").innerHTML = json['stargazers_count'].toLocaleString();
    });
});
