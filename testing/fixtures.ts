/**
 * Shared test fixtures.
 *
 * `sampleWadl` is a compact but branch-complete Launchpad-style WADL document:
 * it has two application docs (one titled "About this service", one other), a
 * service root linking to a collection and an entry, a collection type with a
 * list GET plus named GET and POST(form) operations, an entry type with
 * GET/PUT/PATCH/DELETE plus a named GET, full/diff/page representations
 * exercising links, enums, integers, arrays and `[*]` skips, and the special
 * `HostedFile`/`ScalarValue`/`*-page-resource` types that conversion ignores.
 */

/** A branch-complete Launchpad-style WADL document for conversion tests. */
export const sampleWadl = `<?xml version="1.0"?>
<!DOCTYPE application [
  <!ENTITY nbsp "\\&#160;">
]>
<wadl:application xmlns:wadl="http://research.sun.com/wadl/2006/10" xmlns="http://research.sun.com/wadl/2006/10">
  <wadl:doc xmlns="http://www.w3.org/1999/xhtml" title="About this service">The service.&nbsp;See <a href="https://example.test">the help</a>.</wadl:doc>
  <wadl:doc xmlns="http://www.w3.org/1999/xhtml" title="About version 1.0">Version notes.</wadl:doc>
  <wadl:doc>Untitled application doc.</wadl:doc>

  <wadl:resources base="https://api.launchpad.test/1.0/">
    <wadl:resource path="" type="#service-root"/>
  </wadl:resources>

  <wadl:resource_type id="service-root">
    <wadl:doc>The root of the web service.</wadl:doc>
    <wadl:method name="GET" id="service-root-get">
      <wadl:response>
        <wadl:representation href="#service-root-json"/>
      </wadl:response>
    </wadl:method>
  </wadl:resource_type>

  <wadl:representation mediaType="application/json" id="service-root-json">
    <wadl:param style="plain" name="people_collection_link" path="$['people_collection_link']">
      <wadl:link resource_type="https://api.launchpad.test/1.0/#people"/>
    </wadl:param>
    <wadl:param style="plain" name="me_link" path="$['me_link']">
      <wadl:link resource_type="https://api.launchpad.test/1.0/#person"/>
    </wadl:param>
  </wadl:representation>

  <wadl:resource_type id="people">
    <wadl:doc xmlns="http://www.w3.org/1999/xhtml">Collection of people.</wadl:doc>
    <wadl:method name="GET" id="people-get">
      <wadl:response>
        <wadl:representation href="https://api.launchpad.test/1.0/#person-page"/>
      </wadl:response>
    </wadl:method>
    <wadl:method id="people-getByName" name="GET">
      <wadl:doc xmlns="http://www.w3.org/1999/xhtml">Find a person by name.</wadl:doc>
      <wadl:request>
        <wadl:param style="query" name="ws.op" required="true" fixed="getByName">
          <wadl:doc>The name of the operation being invoked.</wadl:doc>
        </wadl:param>
        <wadl:param style="query" name="name" required="true">
          <wadl:doc xmlns="http://www.w3.org/1999/xhtml">The person name.</wadl:doc>
        </wadl:param>
      </wadl:request>
      <wadl:response>
        <wadl:representation href="https://api.launchpad.test/1.0/#person-full"/>
      </wadl:response>
    </wadl:method>
    <wadl:method id="people-newTeam" name="POST">
      <wadl:doc xmlns="http://www.w3.org/1999/xhtml">Create a new team.</wadl:doc>
      <wadl:request>
        <wadl:representation mediaType="application/x-www-form-urlencoded">
          <wadl:param style="query" name="ws.op" required="true" fixed="newTeam">
            <wadl:doc>The name of the operation being invoked.</wadl:doc>
          </wadl:param>
          <wadl:param style="query" name="display_name" required="true">
            <wadl:doc xmlns="http://www.w3.org/1999/xhtml">Display name.</wadl:doc>
          </wadl:param>
          <wadl:param style="query" name="subscription_policy" required="false">
            <wadl:doc xmlns="http://www.w3.org/1999/xhtml">Policy.</wadl:doc>
            <wadl:option value="Open"/>
            <wadl:option value="Moderated"/>
          </wadl:param>
        </wadl:representation>
      </wadl:request>
      <wadl:response>
        <wadl:param name="Location" style="header">
          <wadl:link resource_type="https://api.launchpad.test/1.0/#person"/>
        </wadl:param>
      </wadl:response>
    </wadl:method>
  </wadl:resource_type>

  <wadl:resource_type id="person">
    <wadl:doc xmlns="http://www.w3.org/1999/xhtml">A person.</wadl:doc>
    <wadl:method name="GET" id="person-get">
      <wadl:response>
        <wadl:representation href="https://api.launchpad.test/1.0/#person-full"/>
      </wadl:response>
    </wadl:method>
    <wadl:method name="PUT" id="person-put">
      <wadl:request>
        <wadl:representation href="https://api.launchpad.test/1.0/#person-full"/>
      </wadl:request>
    </wadl:method>
    <wadl:method name="PATCH" id="person-patch">
      <wadl:request>
        <wadl:representation href="https://api.launchpad.test/1.0/#person-diff"/>
      </wadl:request>
    </wadl:method>
    <wadl:method name="DELETE" id="person-delete"/>
    <wadl:method name="FOO" id="person-foo"/>
    <wadl:method id="person-getMembers" name="GET">
      <wadl:doc xmlns="http://www.w3.org/1999/xhtml">Get members.</wadl:doc>
      <wadl:request>
        <wadl:param style="query" name="ws.op" required="true" fixed="getMembers">
          <wadl:doc>The name of the operation being invoked.</wadl:doc>
        </wadl:param>
      </wadl:request>
    </wadl:method>
  </wadl:resource_type>

  <wadl:representation mediaType="application/json" id="person-full">
    <wadl:param style="plain" name="self_link" path="$['self_link']">
      <wadl:doc>The canonical link to this resource.</wadl:doc>
      <wadl:link resource_type="https://api.launchpad.test/1.0/#person"/>
    </wadl:param>
    <wadl:param style="plain" name="http_etag" path="$['http_etag']">
      <wadl:doc>The value of the HTTP ETag for this resource.</wadl:doc>
    </wadl:param>
    <wadl:param style="plain" required="true" name="name" path="$['name']">
      <wadl:doc xmlns="http://www.w3.org/1999/xhtml">The name.</wadl:doc>
    </wadl:param>
    <wadl:param style="plain" required="true" name="subscription_policy" path="$['subscription_policy']">
      <wadl:doc xmlns="http://www.w3.org/1999/xhtml">Policy.</wadl:doc>
      <wadl:option value="Open"/>
      <wadl:option value="Moderated"/>
    </wadl:param>
  </wadl:representation>

  <wadl:representation mediaType="application/json" id="person-diff">
    <wadl:param style="plain" required="false" name="name" path="$['name']">
      <wadl:doc xmlns="http://www.w3.org/1999/xhtml">The name.</wadl:doc>
    </wadl:param>
  </wadl:representation>

  <wadl:resource_type id="person-page-resource">
    <wadl:method name="GET" id="person-page-resource-get">
      <wadl:response>
        <wadl:representation href="#person-page"/>
      </wadl:response>
    </wadl:method>
  </wadl:resource_type>

  <wadl:representation mediaType="application/json" id="person-page">
    <wadl:param style="plain" name="total_size" path="$['total_size']" required="true"/>
    <wadl:param style="plain" name="start" path="$['start']" required="true"/>
    <wadl:param style="plain" name="entries" path="$['entries']" required="true"/>
    <wadl:param style="plain" name="entry_links" path="$['entries'][*]['self_link']">
      <wadl:link resource_type="https://api.launchpad.test/1.0/#person"/>
    </wadl:param>
  </wadl:representation>

  <wadl:representation mediaType="application/xhtml+xml" id="person-xhtml"/>

  <wadl:resource_type id="branch">
    <wadl:doc xmlns="http://www.w3.org/1999/xhtml">A branch.</wadl:doc>
    <wadl:method name="GET" id="branch-get">
      <wadl:response>
        <wadl:representation href="https://api.launchpad.test/1.0/#branch-full"/>
      </wadl:response>
    </wadl:method>
    <wadl:method name="PATCH" id="branch-patch">
      <wadl:request>
        <wadl:representation href="https://api.launchpad.test/1.0/#branch-diff"/>
      </wadl:request>
    </wadl:method>
    <wadl:method name="DELETE" id="branch-delete"/>
    <wadl:method id="branch-getByPath" name="GET">
      <wadl:doc xmlns="http://www.w3.org/1999/xhtml">Find a branch by path.</wadl:doc>
      <wadl:request>
        <wadl:param style="query" name="ws.op" required="true" fixed="getByPath">
          <wadl:doc>The name of the operation being invoked.</wadl:doc>
        </wadl:param>
        <wadl:param style="query" name="path" required="true">
          <wadl:doc xmlns="http://www.w3.org/1999/xhtml">The branch path.</wadl:doc>
        </wadl:param>
      </wadl:request>
      <wadl:response>
        <wadl:representation href="https://api.launchpad.test/1.0/#branch-full"/>
      </wadl:response>
    </wadl:method>
  </wadl:resource_type>

  <wadl:representation mediaType="application/json" id="branch-full">
    <wadl:param style="plain" name="self_link" path="$['self_link']">
      <wadl:link resource_type="https://api.launchpad.test/1.0/#branch"/>
    </wadl:param>
    <wadl:param style="plain" required="true" name="unique_name" path="$['unique_name']">
      <wadl:doc xmlns="http://www.w3.org/1999/xhtml">Unique name.</wadl:doc>
    </wadl:param>
  </wadl:representation>

  <wadl:representation mediaType="application/json" id="branch-diff">
    <wadl:param style="plain" required="false" name="unique_name" path="$['unique_name']">
      <wadl:doc xmlns="http://www.w3.org/1999/xhtml">Unique name.</wadl:doc>
    </wadl:param>
  </wadl:representation>

  <wadl:resource_type id="HostedFile">
    <wadl:method name="GET" id="HostedFile-get"/>
    <wadl:method name="PUT" id="HostedFile-put"/>
    <wadl:method name="DELETE" id="HostedFile-delete"/>
  </wadl:resource_type>

  <wadl:resource_type id="ScalarValue">
    <wadl:method name="GET" id="ScalarValue-get"/>
  </wadl:resource_type>
</wadl:application>
`;

/** A WADL document with no resource types — triggers a ConversionError. */
export const emptyWadl = `<?xml version="1.0"?>
<wadl:application xmlns:wadl="http://research.sun.com/wadl/2006/10" xmlns="http://research.sun.com/wadl/2006/10">
  <wadl:resources base="https://api.launchpad.test/devel/"/>
</wadl:application>
`;

/** A string that is not a WADL document at all. */
export const notWadl = `{"not":"xml or wadl"}`;
