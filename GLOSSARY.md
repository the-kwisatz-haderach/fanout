# Fanout

Fanout lets people browse upcoming concerts by location, genre and artist, and connect with others who share their tastes.

## Language

### Concerts

**Concert**:
One performance by an Artist at a Venue, starting at a given start time.
_Avoid_: Show, gig, event, date (as a noun for the Concert itself), tour date

**Start time**:
When a Concert begins, in the local time of its Venue.
_Avoid_: Date (for the moment itself), doors, time slot

**Day**:
The calendar day a Concert's start time falls on, in the local time of its Venue.
_Avoid_: Date

**Date Range**:
A window of upcoming Days a Visitor browses, counted from today in each Venue's local time.
_Avoid_: Period, timeframe, window

**Upcoming**:
A Concert is upcoming until its Day has passed in its Venue's local time, so one that started earlier today still counts.
_Avoid_: Future, scheduled

**Artist**:
Whoever plays a Concert, whether a group or a single person.
_Avoid_: Band, act, performer

**Genre**:
A style of music an Artist plays. An Artist has any number of Genres, and a Concert is in its Artist's Genres.
_Avoid_: Style, tag

### Places

**Venue**:
Where a Concert takes place. Every Venue is in exactly one City.
_Avoid_: Location, place, club

**City**:
A city that Venues are in.
_Avoid_: Location, town, area

**Your City**:
The City a Visitor is browsing from, or none.
_Avoid_: Location, home city, current city

**Near**:
A Concert is near when its Venue is in Your City.
_Avoid_: Local, nearby

### Visitors

**Visitor**:
Anyone browsing Fanout, signed in or not.
_Avoid_: User, person, member, customer

**Your Artists**:
The Artists a Visitor has picked to browse, in the order they picked them.
_Avoid_: Followed artists, preferred artists, chosen artists, favourite artists

**Popular Artists**:
The Artists with the most upcoming Concerts, shown instead of Your Artists until the Visitor picks some.
_Avoid_: Top artists, trending artists, suggested artists

**Interested**:
A Visitor is interested in a Concert when they have put it on their shortlist of Concerts they might go to.
_Avoid_: Marked, saved, favourite, bookmarked, going

## Flagged ambiguities

- **How far Near reaches** is undecided. For now, Near means in Your City. It may come to mean within some distance of the Visitor.
- **Tour** is not a term yet. Keep it for a possible named run of an Artist's Concerts (e.g. a "Spring European Tour"). Don't use it for "an Artist's Concerts currently shown".
- **Going** is not a term yet. Keep it for a Visitor saying they will attend a Concert, which is a stronger claim than Interested.
- **Signed-in Visitors** have no term yet. Choose one when connecting with others is designed; don't use "user", and leave "follow" free for connections between people.
