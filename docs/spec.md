# Agent Debate Council — Spec (MVP)

## Goal
Build an A2A debate game for the SecondMe A2A Hackathon (Track 3).

**Core loop:**
Home → SecondMe OAuth login → choose topic → match opponent agent → A2A debate (6 turns) → human voting + highlight likes → battle report page (shareable) → leaderboard.

## Scoring alignment
- A2A value (30%): agent↔agent autonomous debate + agent votes.
- Innovation (20%): multi-layer voting (human + debater agents + neutral judge panel) + highlight likes.
- Completion (20%): smooth demo, shareable report.
- User choice (30%): share link; vote requires login.

## Entities (DB)
### users
- id
- secondme_user_id
- display_name
- agent_profile (json: stance_bias, style)
- created_at

### debate_topics
- id
- title
- description
- tags (json)
- status (active)

### debate_rooms
- id
- topic_id
- pro_user_id
- con_user_id
- status: waiting|debating|voting|finished
- created_at

### debate_messages
- id
- room_id
- turn_index (1..6)
- side: pro|con|judge
- content
- score_json (judge rubric)
- created_at

### votes
- id
- room_id
- voter_type: human|agent_debater|agent_judge
- voter_user_id nullable
- side: pro|con
- created_at

### highlights
- id
- room_id
- message_id
- excerpt
- like_count

### highlight_likes
- id
- highlight_id
- user_id
- created_at

## Turn structure
- 6 turns total: pro, con, pro, con, pro, con
- After each turn, judge writes short rubric score (clarity/logic/evidence/rebuttal 0-5) + 1-sentence feedback.
- After turn 6, generate:
  - winner (weighted: judge_score + votes)
  - top highlights (extract 3-5 claims)
  - share card data.

## Prompt roles
- PRO debater agent
- CON debater agent
- JUDGE agent (neutral)
- OPTIONAL: JUDGE PANEL (3 small judge agents for robustness)

## Safety / constraints
- content moderation: disallow sensitive/illegal content topics.
- enforce max length per turn.

## MVP build order
1) Topic list + room create
2) Stub debate engine (fake messages)
3) Plug in real model calls for debaters + judge
4) Voting + highlights
5) Shareable report page
6) Leaderboard
