-- Bots (link preview fetchers, crawlers, scripts) are no longer recorded as clicks. Remove the ones
-- recorded before, so past stats count people only, like new ones.
DELETE FROM clicks WHERE device = 'bot';
