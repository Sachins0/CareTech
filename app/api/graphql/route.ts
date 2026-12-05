// app/api/graphql/route.ts
// Next.js App Router API Route: any HTTP request to /api/graphql lands here.

import { GraphQLError } from "graphql";
import { createSchema, createYoga } from "graphql-yoga";
import { getServerSession } from "next-auth";
import type { PrismaClient } from "@prisma/client";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// 1. CONTEXT TYPE — what every resolver receives as its 3rd argument
// Now `currentUser` can be `null` if the caller is NOT logged in!
interface CurrentUser {
  id: string;
  role: string;
  editPrivileges: string[];
}

interface GraphQLContext {
  prisma: PrismaClient;
  currentUser: CurrentUser | null;
}

// Helper: ensures a caller is authenticated before a resolver runs
function requireUser(context: GraphQLContext): CurrentUser {
  if (!context.currentUser) {
    throw new GraphQLError("Unauthenticated: please sign in");
  }
  return context.currentUser;
}

// 2. TYPE DEFINITIONS (The Menu — what clients can ask for)
const typeDefs = /* GraphQL */ `
  type CareHome {
    id: String!
    name: String!
    location: String!
    status: String!
    youngPersonsCount: Int!
    manager: String!
    phone: String!
    youngPersons: [YoungPerson!]!
    incidents: [Incident!]!
  }

  type YoungPerson {
    id: String!
    name: String!
    roomNumber: String!
    careHomeId: String!
  }

  type Incident {
    id: String!
    title: String!
    description: String!
    severity: String!
    status: String!
    careHomeId: String!
    youngPersonId: String!
    youngPerson: YoungPerson!
  }

  # Input types bundle multiple mutation arguments into one clean object
  input CreateIncidentInput {
    title: String!
    description: String!
    severity: String!
    careHomeId: String!
    youngPersonId: String!
  }

  type Query {
    homes: [CareHome!]!
    home(id: String!): CareHome
    incidents(careHomeId: String): [Incident!]!
  }

  type Mutation {
    createIncident(input: CreateIncidentInput!): Incident!
    signOffIncident(incidentId: String!, pinCode: String!): Incident!
  }
`;

// 3. RESOLVERS (The Kitchen — how to read & write PostgreSQL)
const resolvers = {
  Query: {
    // Returns all care homes + their nested youngPersons and incidents
    homes: async (_parent: unknown, _args: unknown, context: GraphQLContext) => {
      // TODO (Task 1): Call `requireUser(context)` at the top of EVERY query resolver
      // so unauthenticated GraphQL requests are rejected!
      requireUser(context);
      return context.prisma.careHome.findMany({
        include: {
          youngPersons: true,
          incidents: { include: { youngPerson: true }, orderBy: { createdAt: "desc" } },
        },
        orderBy: { name: "asc" },
      });
    },

    home: async (
      _parent: unknown,
      args: { id: string },
      context: GraphQLContext
    ) => {
      // TODO (Task 1): Call `requireUser(context)` here too!
      requireUser(context)
      return context.prisma.careHome.findUnique({
        include: {
          youngPersons: true,
          incidents: { include: { youngPerson: true }, orderBy: { createdAt: "desc" } },
        },
        where: { id: args.id },
      });
    },

    incidents: async (
      _parent: unknown,
      args: { careHomeId?: string },
      context: GraphQLContext
    ) => {
      // TODO (Task 1): Call `requireUser(context)` here too!
      requireUser(context)
      return context.prisma.incident.findMany({
        where: args.careHomeId ? { careHomeId: args.careHomeId } : undefined,
        include: { youngPerson: true },
        orderBy: { createdAt: "desc" },
      });
    },
  },

  Mutation: {
    createIncident: async (
      _parent: unknown,
      args: {
        input: {
          title: string;
          description: string;
          severity: string;
          careHomeId: string;
          youngPersonId: string;
        };
      },
      context: GraphQLContext
    ) => {
      // TODO (Task 2):
      // 1. Replace `context.currentUser` with `const user = requireUser(context);`
      // 2. Check `!user.editPrivileges.includes("incident")` -> throw GraphQLError
      // 3. Log `user.id` in the `[AUDIT]` line!
      const user = requireUser(context)
      if (!user?.editPrivileges.includes("incident")) {
        throw new GraphQLError("Unauthorized: missing 'incident' edit privilege");
      }
      const incident = await context.prisma.incident.create({
        data: args.input,
        include: { youngPerson: true },
      });
      console.info(
        `[AUDIT] user=${user.id} action=CREATE_INCIDENT id=${incident.id}`
      );
      return incident;
    },

    // TODO (Task 2): Implement `signOffIncident` with RBAC + PIN verification!
    // Follow these 5 steps:
    //   1. `const user = requireUser(context);`
    //   2. Check `if (!user.editPrivileges.includes("signoff"))` -> throw GraphQLError("Unauthorized: only managers can sign off incidents")
    //   3. Look up the StaffUser in DB: `const staff = await context.prisma.staffUser.findUnique({ where: { id: user.id } });`
    //      Verify `if (!staff || staff.pinCode !== args.pinCode)` -> throw GraphQLError("Invalid PIN code")
    //   4. Update incident status: `await context.prisma.incident.update({ where: { id: args.incidentId }, data: { status: "signed_off" }, include: { youngPerson: true } })`
    //   5. Log `[AUDIT] user=${user.id} action=SIGNOFF_INCIDENT id=${updated.id}` and return `updated`!
    signOffIncident: async (
      _parent: unknown,
      args: { incidentId: string; pinCode: string },
      context: GraphQLContext
    ) => {
      const user = requireUser(context);
      if(!user.editPrivileges.includes("signoff")) throw new GraphQLError("Unauthorized: only managers can sign off incidents")
      const staff = await context.prisma.staffUser.findUnique({
        where: {id : user.id}
      })
      if(!staff || staff.pinCode !== args.pinCode) throw new GraphQLError("Invalid PIN code")
      const updated = await context.prisma.incident.update({ where: { id: args.incidentId }, data: { status: "signed_off" }, include: { youngPerson: true } })
      console.info(`[AUDIT] user=${user.id} action=SIGNOFF_INCIDENT id=${updated.id}`)
      return updated
    },
  },
};

// 4. SERVER — Assemble schema + context into GraphQL Yoga
const schema = createSchema<GraphQLContext>({
  typeDefs,
  resolvers,
});

// TODO (Task 3): Build the real context on EVERY incoming request!
// 1. Call `const session = await getServerSession(authOptions);`
// 2. Return `{ prisma, currentUser: session?.user ?? null }`
async function getGraphQLContext(): Promise<GraphQLContext> {
  const session = await getServerSession(authOptions);
  return { prisma, currentUser: session?.user ?? null };
}

const { handleRequest } = createYoga<GraphQLContext>({
  schema,
  // Tell Yoga its URL path so the GraphiQL playground sends requests here
  graphqlEndpoint: "/api/graphql",
  // Required by Next.js App Router (uses standard Web Fetch API)
  fetchAPI: { Response },
});

// Export HTTP handlers for Next.js App Router
export async function GET(request: Request) {
  return handleRequest(request, await getGraphQLContext());
}

export async function POST(request: Request) {
  return handleRequest(request, await getGraphQLContext());
}

export async function OPTIONS(request: Request) {
  return handleRequest(request, await getGraphQLContext());
}
