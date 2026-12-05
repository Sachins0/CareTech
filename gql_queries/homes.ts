// gql_queries/homes.ts
// Shared GraphQL query & mutation strings used on the client side.
// Why keep them in one place?
// 1. Multiple components can import the same query without circular dependencies.
// 2. When a mutation runs, it can easily import GET_HOMES / GET_HOME for `refetchQueries`.

import { gql } from "@apollo/client";

export const GET_HOMES = gql`
  query GetHomes {
    homes {
      id
      name
      location
      youngPersonsCount
      status
      incidents {
        id
        status
      }
    }
  }
`;

export const GET_HOME = gql`
  query GetHome($id: String!) {
    home(id: $id) {
      id
      name
      location
      status
      youngPersonsCount
      manager
      phone
      youngPersons {
        id
        name
        roomNumber
      }
      incidents {
        id
        title
        description
        severity
        status
        youngPerson {
          id
          name
        }
      }
    }
  }
`;

export const CREATE_INCIDENT = gql`
  mutation CreateIncident($input: CreateIncidentInput!) {
    createIncident(input: $input) {
      id
      title
      description
      severity
      status
      careHomeId
      youngPersonId
      youngPerson {
        id
        name
      }
    }
  }
`;

export const SIGN_OFF_INCIDENT = gql`
  mutation SignOffIncident($incidentId: String!, $pinCode: String!) {
    signOffIncident(incidentId: $incidentId, pinCode: $pinCode) {
      id
      status
    }
  }
`;
