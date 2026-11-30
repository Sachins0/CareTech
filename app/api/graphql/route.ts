// app/api/graphql/route.ts
// Next.js App Router API Route: any HTTP request to /api/graphql lands here.

import { GraphQLError } from "graphql";
import { createSchema, createYoga } from "graphql-yoga";
import type { PrismaClient } from "@prisma/client";
import { prisma } from "@/lib/prisma";

// 1. CONTEXT TYPE — what every resolver receives as its 3rd argument
// We include a simulated `currentUser` here to practice server-side RBAC.
// In Project 4, NextAuth will populate this from a real login session!
interface CurrentUser {
  id: string;
  editPrivileges: string[];
}

interface GraphQLContext {
  prisma: PrismaClient;
  currentUser: CurrentUser;
}

const DEMO_USER: CurrentUser = {
  id: "staff_demo_1",
  editPrivileges: ["incident"],
};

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
  }
`;

// 3. RESOLVERS (The Kitchen — how to read & write PostgreSQL)
const resolvers = {
  Query: {
    // Returns all care homes + their nested youngPersons and incidents
    homes: async (_parent: unknown, _args: unknown, context: GraphQLContext) => {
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
      return context.prisma.incident.findMany({
        where: args.careHomeId ? { careHomeId: args.careHomeId } : undefined,
        include: { youngPerson: true },
        orderBy: { createdAt: "desc" },
      });
    },
  },

  Mutation: {
    // TODO (Your Task!): Implement createIncident!
    // Follow LiefCare's 3-step write pattern:
    //   1. Privilege check: if !context.currentUser.editPrivileges.includes("incident"),
    //      throw new GraphQLError("Unauthorized: missing 'incident' edit privilege")
    //   2. Prisma write: create the incident using `args.input` and `include: { youngPerson: true }`
    //   3. Audit log: console.info(`[AUDIT] user=${context.currentUser.id} action=CREATE_INCIDENT id=${incident.id}`)
    //   4. Return the created incident!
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
      if(!context.currentUser.editPrivileges.includes("incident")) throw new GraphQLError("Unauthorized: missing 'incident' edit privilege");
      const incident = await context.prisma.incident.create({
        data: args.input,
        include: {youngPerson: true}
      })
      console.info(`[AUDIT] user=${context.currentUser.id} action=CREATE_INCIDENT id=${incident.id}`)
      return incident;
    },
  },
};

// 4. SERVER — Assemble schema + context into GraphQL Yoga
const schema = createSchema<GraphQLContext>({
  typeDefs,
  resolvers,
});

const { handleRequest } = createYoga<GraphQLContext>({
  schema,
  // Tell Yoga its URL path so the GraphiQL playground sends requests here
  graphqlEndpoint: "/api/graphql",
  // Build the context for EVERY incoming request
  context: () => ({ prisma, currentUser: DEMO_USER }),
  // Required by Next.js App Router (uses standard Web Fetch API)
  fetchAPI: { Response },
});

// Export HTTP handlers for Next.js App Router
export async function GET(request: Request) {
  return handleRequest(request, { prisma, currentUser: DEMO_USER });
}

export async function POST(request: Request) {
  return handleRequest(request, { prisma, currentUser: DEMO_USER });
}

export async function OPTIONS(request: Request) {
  return handleRequest(request, { prisma, currentUser: DEMO_USER });
}
