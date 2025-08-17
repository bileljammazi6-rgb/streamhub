-- StreamHub Empire - COMPLETE Database with ALL Features
-- Movies, Series, Users, Games, AI Chat, Social Features, Watch Parties

-- Drop existing tables
DROP TABLE IF EXISTS messages CASCADE;
DROP TABLE IF EXISTS chat_sessions CASCADE;
DROP TABLE IF EXISTS feed_posts CASCADE;
DROP TABLE IF EXISTS post_likes CASCADE;
DROP TABLE IF EXISTS post_comments CASCADE;
DROP TABLE IF EXISTS user_watch_history CASCADE;
DROP TABLE IF EXISTS user_favorites CASCADE;
DROP TABLE IF EXISTS content_ratings CASCADE;
DROP TABLE IF EXISTS game_scores CASCADE;
DROP TABLE IF EXISTS watch_parties CASCADE;
DROP TABLE IF EXISTS watch_party_participants CASCADE;
DROP TABLE IF EXISTS comments CASCADE;
DROP TABLE IF EXISTS episodes CASCADE;
DROP TABLE IF EXISTS series CASCADE;
DROP TABLE IF EXISTS movies CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (extends auth.users)
CREATE TABLE users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    avatar_url TEXT,
    bio TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Movies table
CREATE TABLE movies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    tmdb_id INTEGER UNIQUE,
    overview TEXT,
    poster_path TEXT,
    backdrop_path TEXT,
    release_date DATE,
    genre_ids INTEGER[],
    vote_average DECIMAL(3,1),
    watch_links TEXT[] NOT NULL DEFAULT '{}',
    type VARCHAR(10) NOT NULL DEFAULT 'movie',
    view_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Series table
CREATE TABLE series (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    tmdb_id INTEGER UNIQUE,
    overview TEXT,
    poster_path TEXT,
    backdrop_path TEXT,
    first_air_date DATE,
    genre_ids INTEGER[],
    vote_average DECIMAL(3,1),
    type VARCHAR(10) NOT NULL DEFAULT 'tv',
    total_seasons INTEGER DEFAULT 1,
    total_episodes INTEGER DEFAULT 1,
    status VARCHAR(20) DEFAULT 'ongoing',
    view_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Episodes table
CREATE TABLE episodes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    series_id UUID NOT NULL REFERENCES series(id) ON DELETE CASCADE,
    season_number INTEGER NOT NULL DEFAULT 1,
    episode_number INTEGER NOT NULL,
    title VARCHAR(255),
    overview TEXT,
    still_path TEXT,
    air_date DATE,
    watch_links TEXT[] NOT NULL DEFAULT '{}',
    duration INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(series_id, season_number, episode_number)
);

-- Watch Parties table
CREATE TABLE watch_parties (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    content_type VARCHAR(10) NOT NULL CHECK (content_type IN ('movie', 'episode')),
    movie_id UUID REFERENCES movies(id) ON DELETE CASCADE,
    episode_id UUID REFERENCES episodes(id) ON DELETE CASCADE,
    host_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    room_code VARCHAR(20) UNIQUE NOT NULL,
    is_active BOOLEAN DEFAULT true,
    playback_time INTEGER DEFAULT 0,
    is_playing BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CHECK (
        (content_type = 'movie' AND movie_id IS NOT NULL AND episode_id IS NULL) OR
        (content_type = 'episode' AND episode_id IS NOT NULL AND movie_id IS NULL)
    )
);

-- Watch Party Participants
CREATE TABLE watch_party_participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    party_id UUID NOT NULL REFERENCES watch_parties(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(party_id, user_id)
);

-- Comments table (for live chat during movies and episodes)
CREATE TABLE comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    content_type VARCHAR(10) NOT NULL CHECK (content_type IN ('movie', 'episode')),
    movie_id UUID REFERENCES movies(id) ON DELETE CASCADE,
    episode_id UUID REFERENCES episodes(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    video_timestamp INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CHECK (
        (content_type = 'movie' AND movie_id IS NOT NULL AND episode_id IS NULL) OR
        (content_type = 'episode' AND episode_id IS NOT NULL AND movie_id IS NULL)
    )
);

-- Feed Posts table
CREATE TABLE feed_posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    image_url TEXT,
    post_type VARCHAR(20) DEFAULT 'general',
    movie_id UUID REFERENCES movies(id) ON DELETE CASCADE,
    series_id UUID REFERENCES series(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Post Likes table
CREATE TABLE post_likes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES feed_posts(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(post_id, user_id)
);

-- Post Comments table
CREATE TABLE post_comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES feed_posts(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Chat Sessions table (for AI chat and friend chat)
CREATE TABLE chat_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    session_type VARCHAR(20) NOT NULL CHECK (session_type IN ('ai', 'friend')),
    friend_id UUID REFERENCES users(id) ON DELETE CASCADE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Messages table (for AI chat and friend chat)
CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
    sender_type VARCHAR(10) NOT NULL CHECK (sender_type IN ('user', 'ai', 'friend')),
    content TEXT NOT NULL,
    message_type VARCHAR(20) DEFAULT 'text',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User Watch History table
CREATE TABLE user_watch_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    content_type TEXT NOT NULL CHECK (content_type IN ('movie', 'episode')),
    content_id TEXT NOT NULL,
    content_title TEXT NOT NULL,
    watched_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    progress INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User Favorites table
CREATE TABLE user_favorites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    content_type TEXT NOT NULL CHECK (content_type IN ('movie', 'series')),
    content_id TEXT NOT NULL,
    content_title TEXT NOT NULL,
    added_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Content Ratings table
CREATE TABLE content_ratings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    content_type TEXT NOT NULL CHECK (content_type IN ('movie', 'episode')),
    content_id TEXT NOT NULL,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Game Scores table
CREATE TABLE game_scores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    username TEXT NOT NULL,
    game_type TEXT NOT NULL CHECK (game_type IN ('snake', 'tetris', 'memory', 'puzzle')),
    score INTEGER NOT NULL,
    level INTEGER,
    time_played INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_movies_title ON movies(title);
CREATE INDEX idx_series_title ON series(title);
CREATE INDEX idx_episodes_series_id ON episodes(series_id);
CREATE INDEX idx_watch_parties_host_id ON watch_parties(host_id);
CREATE INDEX idx_watch_parties_room_code ON watch_parties(room_code);
CREATE INDEX idx_comments_user_id ON comments(user_id);
CREATE INDEX idx_feed_posts_user_id ON feed_posts(user_id);
CREATE INDEX idx_feed_posts_created_at ON feed_posts(created_at DESC);
CREATE INDEX idx_post_likes_post_id ON post_likes(post_id);
CREATE INDEX idx_post_comments_post_id ON post_comments(post_id);
CREATE INDEX idx_chat_sessions_user_id ON chat_sessions(user_id);
CREATE INDEX idx_messages_session_id ON messages(session_id);
CREATE INDEX idx_messages_created_at ON messages(created_at DESC);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE movies ENABLE ROW LEVEL SECURITY;
ALTER TABLE series ENABLE ROW LEVEL SECURITY;
ALTER TABLE episodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE watch_parties ENABLE ROW LEVEL SECURITY;
ALTER TABLE watch_party_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE feed_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_watch_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_scores ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Movies are viewable by everyone" ON movies FOR SELECT USING (true);
CREATE POLICY "Series are viewable by everyone" ON series FOR SELECT USING (true);
CREATE POLICY "Episodes are viewable by everyone" ON episodes FOR SELECT USING (true);

CREATE POLICY "Users can view active watch parties" ON watch_parties FOR SELECT USING (is_active = true);
CREATE POLICY "Users can create watch parties" ON watch_parties FOR INSERT WITH CHECK (auth.uid() = host_id);
CREATE POLICY "Users can update their own watch parties" ON watch_parties FOR UPDATE USING (auth.uid() = host_id);

CREATE POLICY "Comments are viewable by everyone" ON comments FOR SELECT USING (true);
CREATE POLICY "Users can comment on content" ON comments FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Feed posts are viewable by everyone" ON feed_posts FOR SELECT USING (true);
CREATE POLICY "Users can create feed posts" ON feed_posts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own feed posts" ON feed_posts FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own feed posts" ON feed_posts FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Post likes are viewable by everyone" ON post_likes FOR SELECT USING (true);
CREATE POLICY "Users can like posts" ON post_likes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can unlike their own likes" ON post_likes FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Post comments are viewable by everyone" ON post_comments FOR SELECT USING (true);
CREATE POLICY "Users can comment on posts" ON post_comments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own post comments" ON post_comments FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own post comments" ON post_comments FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view their own chat sessions" ON chat_sessions FOR SELECT USING (auth.uid() = user_id OR auth.uid() = friend_id);
CREATE POLICY "Users can create chat sessions" ON chat_sessions FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view messages in their sessions" ON messages FOR SELECT USING (
    session_id IN (
        SELECT id FROM chat_sessions 
        WHERE user_id = auth.uid() OR friend_id = auth.uid()
    )
);
CREATE POLICY "Users can send messages" ON messages FOR INSERT WITH CHECK (
    session_id IN (
        SELECT id FROM chat_sessions 
        WHERE user_id = auth.uid() OR friend_id = auth.uid()
    )
);

-- User data policies
CREATE POLICY "Users can view their own watch history" ON user_watch_history FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own watch history" ON user_watch_history FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own watch history" ON user_watch_history FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own watch history" ON user_watch_history FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view their own favorites" ON user_favorites FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own favorites" ON user_favorites FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own favorites" ON user_favorites FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own favorites" ON user_favorites FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view all content ratings" ON content_ratings FOR SELECT USING (true);
CREATE POLICY "Users can insert their own content ratings" ON content_ratings FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own content ratings" ON content_ratings FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own content ratings" ON content_ratings FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view all game scores" ON game_scores FOR SELECT USING (true);
CREATE POLICY "Users can insert their own game scores" ON game_scores FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own game scores" ON game_scores FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own game scores" ON game_scores FOR DELETE USING (auth.uid() = user_id);

-- Grant permissions
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT SELECT ON movies, series, episodes, feed_posts, post_likes, post_comments, game_scores, content_ratings TO anon;

-- Insert all movies from your movieLinks.ts
INSERT INTO movies (title, watch_links) VALUES
('interstellar', ARRAY['https://pixeldrain.com/api/file/AeJScF7G']),
('17 again', ARRAY['https://pixeldrain.com/api/file/DNGsiNcv']),
('mission impossible final reckoning', ARRAY['https://pixeldrain.com/api/file/ByucVF3t']),
('stranger when we meet', ARRAY['https://pixeldrain.com/api/file/r4cB6Aj5']),
('vini jr', ARRAY['https://pixeldrain.com/api/file/kBkZSXe4']),
('sonic 3', ARRAY['https://pixeldrain.com/api/file/GyzsmZsU']),
('death of the unicorn', ARRAY['https://pixeldrain.com/api/file/UtcYURtk']),
('memento', ARRAY['https://pixeldrain.com/api/file/vZeEZ7WM']),
('mirage', ARRAY['https://pixeldrain.com/api/file/x5LY56c9']),
('garfield', ARRAY['https://pixeldrain.com/api/file/ZbnWak2C']),
('elemental', ARRAY['https://pixeldrain.com/api/file/X1cAtnCo']),
('moana', ARRAY['https://pixeldrain.com/api/file/tg6RPcZj']),
('moana 2', ARRAY['https://pixeldrain.com/api/file/PvcFhorc']),
('big hero 6', ARRAY['https://pixeldrain.com/api/file/Z3usXvQR']),
('frozen', ARRAY['https://pixeldrain.com/api/file/nhGyUEWE']),
('the match', ARRAY['https://pixeldrain.com/api/file/cCbj6zmF']),
('inception', ARRAY['https://pixeldrain.com/api/file/gknricf2']),
('shutter island', ARRAY['https://pixeldrain.com/api/file/mohEYXXw']),
('the conjuring', ARRAY['https://pixeldrain.com/api/file/A2F5GF4n']),
('gone girl', ARRAY['https://pixeldrain.com/api/file/SEUBGe5E']),
('the shawshank redemption', ARRAY['https://pixeldrain.com/api/file/1BDdAyo9']),
('deadpool', ARRAY['https://pixeldrain.com/api/file/7q5fNMVX']),
('hereditary', ARRAY['https://pixeldrain.com/api/file/TcoXyNTd']),
('blade runner 2049', ARRAY['https://pixeldrain.com/api/file/3WE1FrNn']),
('se7en', ARRAY['https://pixeldrain.com/api/file/5WCTREq7']),
('oldboy', ARRAY['https://pixeldrain.com/api/file/mJHcZype']),
('a quiet place', ARRAY['https://pixeldrain.com/api/file/ZFHXra4f']),
('parasite', ARRAY['https://pixeldrain.com/api/file/z3x7ufGR']),
('the matrix', ARRAY['https://pixeldrain.com/api/file/wh3iPhbw']),
('get out', ARRAY['https://pixeldrain.com/api/file/tRMxPrEh']),
('fight club', ARRAY['https://pixeldrain.com/api/file/1GSreeCN']),
('zombieland', ARRAY['https://pixeldrain.com/api/file/31erh9yM']),
('the dark knight', ARRAY['https://pixeldrain.com/api/file/2XxUnAiL']),
('pulp fiction', ARRAY['https://pixeldrain.com/api/file/xhmTwHc5']),
('arrival', ARRAY['https://pixeldrain.com/api/file/GSiZcGxu']),
('the exorcist', ARRAY['https://pixeldrain.com/api/file/Vqu2u1jZ']),
('la la land', ARRAY['https://pixeldrain.com/api/file/9eMsbMaT']),
('the big lebowski', ARRAY['https://pixeldrain.com/api/file/sk84MG4s']),
('prisoners', ARRAY['https://pixeldrain.com/api/file/r4e4kqXZ']),
('mad max: fury road', ARRAY['https://pixeldrain.com/api/file/enEkogsJ']),
('whiplash', ARRAY['https://pixeldrain.com/api/file/bduADEUE']),
('django unchained', ARRAY['https://pixeldrain.com/api/file/bduADEU']),
('her', ARRAY['https://pixeldrain.com/api/file/mBpGfW5k']),
('the sixth sense', ARRAY['https://pixeldrain.com/api/file/N7BqqAcR']),
('guardians of the galaxy', ARRAY['https://pixeldrain.com/api/file/Ay2n7tbE']),
('it', ARRAY['https://pixeldrain.com/api/file/pvMFBERU']),
('knives out', ARRAY['https://pixeldrain.com/api/file/vbz3UouH']),
('the wolf of wall street', ARRAY['https://pixeldrain.com/api/file/NRYezmAR']),
('ex machina', ARRAY['https://pixeldrain.com/api/file/MsnSAGph']),
('amelie', ARRAY['https://pixeldrain.com/api/file/okivRoKv']),
('drive', ARRAY['https://pixeldrain.com/api/file/Ynk1UBSZ']),
('spirited away', ARRAY['https://pixeldrain.com/api/file/SwBc7Xmn']),
('the departed', ARRAY['https://pixeldrain.com/api/file/k2Jwycuc']),
('edge of tomorrow', ARRAY['https://pixeldrain.com/api/file/5jeA4biy']),
('black swan', ARRAY['https://pixeldrain.com/api/file/RqNxZDhr']),
('good will hunting', ARRAY['https://pixeldrain.com/api/file/yeHG7CJY']),
('sicario', ARRAY['https://pixeldrain.com/api/file/iJ5Rrvab']),
('the truman show', ARRAY['https://pixeldrain.com/api/file/Zs1t2nZe']),
('annihilation', ARRAY['https://pixeldrain.com/api/file/9ihL6zh5']),
('there will be blood', ARRAY['https://pixeldrain.com/api/file/3yp82uMk']),
('inglourious basterds', ARRAY['https://pixeldrain.com/api/file/QDFGSrwX']),
('the social network', ARRAY['https://pixeldrain.com/api/file/33VZYPQV']),
('the fast and the furious', ARRAY['https://pixeldrain.com/api/file/Fg2hjBDz']),
('2 fast 2 furious', ARRAY['https://pixeldrain.com/api/file/hjjiiJNu']),
('the fast and the furious: tokyo drift', ARRAY['https://pixeldrain.com/api/file/Sbf3majB']),
('fast & furious', ARRAY['https://pixeldrain.com/api/file/FnBffMgK']),
('fast & furious 6', ARRAY['https://pixeldrain.com/api/file/NYExaXxu']),
('furious 7', ARRAY['https://pixeldrain.com/api/file/ffbrzfyK']),
('the fate of the furious', ARRAY['https://pixeldrain.com/api/file/KkemW2Ez']),
('fast & furious presents: hobbs & shaw', ARRAY['https://pixeldrain.com/api/file/kCBtproH']),
('f9: the fast saga', ARRAY['https://pixeldrain.com/api/file/m2EdMHuv']),
('your name', ARRAY['https://pixeldrain.com/api/file/i6QpqBUi']),
('a silent voice', ARRAY['https://pixeldrain.com/api/file/SqALgvZU']),
('real steel', ARRAY['https://pixeldrain.com/api/file/EqUVUAoi']),
('smurfs 2025', ARRAY['https://pixeldrain.com/api/file/wn35moT2']),
('weapons 2025', ARRAY['https://pixeldrain.com/api/file/ZEig7fSJ']),
('the pickup', ARRAY['https://pixeldrain.com/api/file/nW2DCHMF']),
('jurassic world 2025', ARRAY['https://pixeldrain.com/api/file/bSvpr6f9']),
('honest thief', ARRAY['https://pixeldrain.com/api/file/9LrTQZJP']),
('luck', ARRAY['https://pixeldrain.com/api/file/9Nz5wR53']),
('how to train your dragon', ARRAY['https://pixeldrain.com/api/file/7hZHRPm8']),
('nobody2', ARRAY['https://pixeldrain.com/api/file/A9kgeSY6']),
('superman', ARRAY['https://pixeldrain.com/api/file/91BkRMBr']);

-- Insert series
INSERT INTO series (title) VALUES
('mobland'),
('all of us are dead'),
('the queen''s gambit'),
('attack on titan'),
('the chestnut man'),
('train to busan');

-- Insert episodes for Mobland (Season 1)
INSERT INTO episodes (series_id, season_number, episode_number, title, watch_links) VALUES
((SELECT id FROM series WHERE title = 'mobland'), 1, 1, 'Episode 1', ARRAY['https://pixeldrain.com/api/file/c1yALumo']),
((SELECT id FROM series WHERE title = 'mobland'), 1, 2, 'Episode 2', ARRAY['https://pixeldrain.com/api/file/5vByKXNB']),
((SELECT id FROM series WHERE title = 'mobland'), 1, 3, 'Episode 3', ARRAY['https://pixeldrain.com/api/file/qwZSeP5c']),
((SELECT id FROM series WHERE title = 'mobland'), 1, 4, 'Episode 4', ARRAY['https://download2391.mediafire.com/…/Mobland+S01+004+720p.mp4']),
((SELECT id FROM series WHERE title = 'mobland'), 1, 5, 'Episode 5', ARRAY['https://pixeldrain.com/api/file/9F3gFRvF']),
((SELECT id FROM series WHERE title = 'mobland'), 1, 6, 'Episode 6', ARRAY['https://pixeldrain.com/api/file/2untTLEh']),
((SELECT id FROM series WHERE title = 'mobland'), 1, 7, 'Episode 7', ARRAY['https://pixeldrain.com/api/file/4JuMeWG8']),
((SELECT id FROM series WHERE title = 'mobland'), 1, 8, 'Episode 8', ARRAY['https://pixeldrain.com/api/file/ykgLmxs9']),
((SELECT id FROM series WHERE title = 'mobland'), 1, 9, 'Episode 9', ARRAY['https://pixeldrain.com/api/file/FKPTCSaQ']),
((SELECT id FROM series WHERE title = 'mobland'), 1, 10, 'Episode 10', ARRAY['https://pixeldrain.com/api/file/aAcYYP26']);

-- Insert episodes for All of Us Are Dead (Season 1)
INSERT INTO episodes (series_id, season_number, episode_number, title, watch_links) VALUES
((SELECT id FROM series WHERE title = 'all of us are dead'), 1, 1, 'Episode 1', ARRAY['https://pixeldrain.com/api/file/WG3NJoAK']),
((SELECT id FROM series WHERE title = 'all of us are dead'), 1, 2, 'Episode 2', ARRAY['https://pixeldrain.com/api/file/xv1y74MP']),
((SELECT id FROM series WHERE title = 'all of us are dead'), 1, 3, 'Episode 3', ARRAY['https://pixeldrain.com/api/file/TKkpUnwJ']),
((SELECT id FROM series WHERE title = 'all of us are dead'), 1, 4, 'Episode 4', ARRAY['https://pixeldrain.com/api/file/2GDstPyV']),
((SELECT id FROM series WHERE title = 'all of us are dead'), 1, 5, 'Episode 5', ARRAY['https://pixeldrain.com/api/file/EokWU4JK']);

-- Insert episodes for The Queen's Gambit (Season 1)
INSERT INTO episodes (series_id, season_number, episode_number, title, watch_links) VALUES
((SELECT id FROM series WHERE title = 'the queen''s gambit'), 1, 1, 'Episode 1', ARRAY['https://pixeldrain.com/api/file/452dw9vK']),
((SELECT id FROM series WHERE title = 'the queen''s gambit'), 1, 2, 'Episode 2', ARRAY['https://pixeldrain.com/api/file/EE4Sx96w']),
((SELECT id FROM series WHERE title = 'the queen''s gambit'), 1, 3, 'Episode 3', ARRAY['https://pixeldrain.com/api/file/v96e4qxD']),
((SELECT id FROM series WHERE title = 'the queen''s gambit'), 1, 4, 'Episode 4', ARRAY['https://pixeldrain.com/api/file/YYa121XQ']),
((SELECT id FROM series WHERE title = 'the queen''s gambit'), 1, 5, 'Episode 5', ARRAY['https://pixeldrain.com/api/file/22icFfDJ']);

-- Insert episodes for Attack on Titan (Season 1)
INSERT INTO episodes (series_id, season_number, episode_number, title, watch_links) VALUES
((SELECT id FROM series WHERE title = 'attack on titan'), 1, 1, 'Episode 1', ARRAY['https://pixeldrain.com/api/file/jiAm7kxg']),
((SELECT id FROM series WHERE title = 'attack on titan'), 1, 2, 'Episode 2', ARRAY['https://pixeldrain.com/api/file/SBVUfsvw']),
((SELECT id FROM series WHERE title = 'attack on titan'), 1, 3, 'Episode 3', ARRAY['https://pixeldrain.com/api/file/RnKc3j6j']),
((SELECT id FROM series WHERE title = 'attack on titan'), 1, 4, 'Episode 4', ARRAY['https://pixeldrain.com/api/file/TgA7Nf9p']),
((SELECT id FROM series WHERE title = 'attack on titan'), 1, 5, 'Episode 5', ARRAY['https://pixeldrain.com/api/file/5YNAWddf']),
((SELECT id FROM series WHERE title = 'attack on titan'), 1, 6, 'Episode 6', ARRAY['https://pixeldrain.com/api/file/4H5xGTt5']);

-- Insert episodes for The Chestnut Man (Season 1)
INSERT INTO episodes (series_id, season_number, episode_number, title, watch_links) VALUES
((SELECT id FROM series WHERE title = 'the chestnut man'), 1, 1, 'Episode 1', ARRAY['https://pixeldrain.com/api/file/bwLgnrZg']),
((SELECT id FROM series WHERE title = 'the chestnut man'), 1, 2, 'Episode 2', ARRAY['https://pixeldrain.com/api/file/o9pSYTm1']),
((SELECT id FROM series WHERE title = 'the chestnut man'), 1, 3, 'Episode 3', ARRAY['https://pixeldrain.com/api/file/8X2zDuMj']),
((SELECT id FROM series WHERE title = 'the chestnut man'), 1, 4, 'Episode 4', ARRAY['https://pixeldrain.com/api/file/Duyo4u3J']),
((SELECT id FROM series WHERE title = 'the chestnut man'), 1, 5, 'Episode 5', ARRAY['https://pixeldrain.com/api/file/nwPFNU59']),
((SELECT id FROM series WHERE title = 'the chestnut man'), 1, 6, 'Episode 6', ARRAY['https://pixeldrain.com/api/file/E3TAe2Nz']);

-- Insert episodes for Train to Busan (Season 1)
INSERT INTO episodes (series_id, season_number, episode_number, title, watch_links) VALUES
((SELECT id FROM series WHERE title = 'train to busan'), 1, 1, 'Episode 1', ARRAY['https://pixeldrain.com/api/file/HFzG4HAp']);

-- Show results
SELECT 'StreamHub Empire COMPLETE Database Ready!' as status;
SELECT COUNT(*) as total_movies FROM movies;
SELECT COUNT(*) as total_series FROM series;
SELECT COUNT(*) as total_episodes FROM episodes;
SELECT COUNT(*) as total_tables FROM information_schema.tables WHERE table_schema = 'public';
