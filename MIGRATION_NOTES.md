# Migration from PostgreSQL to MongoDB

## Summary

The project has been successfully migrated from PostgreSQL with Drizzle ORM to MongoDB with Mongoose.

## Changes Made

### 1. Dependencies
- ✅ Removed: `drizzle-orm`, `drizzle-kit`, `postgres`
- ✅ Added: `mongoose`

### 2. Database Models
- ✅ Created Mongoose models in `db/models/`:
  - `User.ts` - User accounts
  - `Session.ts` - Monitoring sessions
  - `StudentConsent.ts` - Student consent records
  - `SessionLog.ts` - Audit logs

### 3. Database Connection
- ✅ Updated `db/index.ts` to use Mongoose connection with connection caching
- ✅ Uses `MONGODB_URI` environment variable instead of `DATABASE_URL`

### 4. API Routes Updated
- ✅ `/api/auth/register` - Uses Mongoose User model
- ✅ `/api/auth/login` - Uses Mongoose User model
- ✅ `/api/auth/me` - Uses Mongoose User model
- ✅ `/api/sessions` - Uses Mongoose Session and SessionLog models
- ✅ `/api/sessions/[sessionId]` - Uses Mongoose models
- ✅ `/api/sessions/[sessionId]/consent` - Uses Mongoose StudentConsent model

### 5. Authentication Library
- ✅ Updated `lib/auth.ts` to use Mongoose User model
- ✅ Changed `user.id` to `user._id.toString()` for MongoDB ObjectIds

### 6. Configuration Files
- ✅ Removed `drizzle.config.ts`
- ✅ Removed `db/schema.ts` (Drizzle schema)
- ✅ Updated `.env.example` to use `MONGODB_URI`
- ✅ Updated `package.json` scripts (removed Drizzle commands)

### 7. Documentation
- ✅ Updated README.md with MongoDB setup instructions
- ✅ Updated database schema documentation

## Environment Variables

### Before (PostgreSQL):
```env
DATABASE_URL=postgresql://user:password@localhost:5432/screen_monitoring
```

### After (MongoDB):
```env
MONGODB_URI=mongodb://localhost:27017/screen_monitoring
# Or for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/screen_monitoring
```

## Key Differences

### Object IDs
- PostgreSQL used UUIDs
- MongoDB uses ObjectIds
- All `user.id` references changed to `user._id.toString()`

### Queries
- Drizzle ORM queries replaced with Mongoose queries
- `db.select().from(users).where(...)` → `User.find({ ... })`
- `db.insert(...).values(...)` → `Model.create({ ... })`
- `db.update(...).set(...)` → `model.property = value; await model.save()`

### Schema Definition
- Drizzle used TypeScript schema definitions
- Mongoose uses Schema definitions with TypeScript interfaces
- Automatic timestamps handled by Mongoose

### Indexes
- Indexes defined in Mongoose schemas
- Automatically created on first use

## Migration Steps for Existing Data

If you have existing PostgreSQL data, you'll need to:

1. Export data from PostgreSQL
2. Transform data format (UUIDs to ObjectIds, etc.)
3. Import into MongoDB

However, since this is a new project, no data migration is needed.

## Testing

After migration:
1. ✅ All dependencies installed
2. ✅ No linting errors
3. ✅ All API routes updated
4. ✅ Database connection configured

## Next Steps

1. Set `MONGODB_URI` in `.env.local`
2. Start MongoDB (local or use MongoDB Atlas)
3. Run the application - collections will be created automatically
4. Test user registration and session creation

## Benefits of MongoDB

- ✅ No migrations needed - schema evolves automatically
- ✅ Flexible schema for metadata fields
- ✅ Easy to scale with MongoDB Atlas
- ✅ Native JSON support
- ✅ Automatic connection pooling
- ✅ Built-in replication and sharding support

