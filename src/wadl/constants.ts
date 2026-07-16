export const WADL_ACCEPT = "application/vd.sun.wadl+xml";
export const API_HOST_PREFIX = "api.";

/**
 * WADL element names that must always be parsed as arrays.
 *
 * fast-xml-parser collapses a single child element to an object; forcing these
 * repeatable elements to arrays keeps downstream traversal uniform.
 */
export const WADL_ARRAY_TAGS: Record<string, true> = {
  param: true,
  method: true,
  option: true,
  representation: true,
  resource_type: true,
  doc: true,
  link: true,
  resource: true,
  response: true,
};
