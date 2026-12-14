const slugify = (str) =>
  str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const makeChapter = ({
  title,
  description,
  difficulty = 'beginner',
  estimatedMinutes = 30,
  skills = [],
  resources = [],
}) => ({
  title,
  slug: slugify(title),
  description,
  topics: [
    {
      title,
      slug: slugify(title),
      description,
      lessonContent: description,
      learningObjectives: [
        `Understand the concepts of ${title}`,
        `Apply ${title} in defensive networking & systems administration`,
      ],
      importantConcepts: [title],
      prerequisites: ['Basic computer & networking awareness'],
      difficulty,
      estimatedMinutes,
      skills,
      resources,
    },
  ],
});

const secCh = (title, description, url, provider = 'NIST / OWASP', isOfficial = true, extra = {}) =>
  makeChapter({
    title,
    description,
    difficulty: extra.difficulty || 'beginner',
    skills: [extra.skill || 'Cybersecurity'],
    resources: [
      {
        title: `${provider}: ${title}`,
        provider,
        description: `Defensive and authorized security guide covering ${title}.`,
        url,
        resourceType: isOfficial ? 'documentation' : 'article',
        difficulty: extra.difficulty || 'beginner',
        isOfficial,
      },
    ],
  });

const netCh = (title, description, url, provider = 'Cloudflare Learning', isOfficial = false, extra = {}) =>
  makeChapter({
    title,
    description,
    difficulty: extra.difficulty || 'intermediate',
    skills: [extra.skill || 'Computer Networks'],
    resources: [
      {
        title: `${provider}: ${title}`,
        provider,
        description: `Visual networking explanation and protocol walkthrough for ${title}.`,
        url,
        resourceType: isOfficial ? 'documentation' : 'article',
        difficulty: extra.difficulty || 'intermediate',
        isOfficial,
      },
    ],
  });

const linuxNetCh = (title, description, url, provider = 'Ubuntu Server Docs', extra = {}) =>
  makeChapter({
    title,
    description,
    difficulty: extra.difficulty || 'intermediate',
    skills: ['Linux Networking'],
    resources: [
      {
        title: `${provider}: ${title}`,
        provider,
        description: `Linux command-line networking reference for ${title}.`,
        url,
        resourceType: 'documentation',
        difficulty: extra.difficulty || 'intermediate',
        isOfficial: true,
      },
    ],
  });

export const NETWORKING_CYBER_CHAPTERS_CATALOG = {
  'networking-and-cybersecurity:security-fundamentals': [
    secCh('Introduction to Information Security', 'Protecting digital assets, systems, and data from unauthorized access.', 'https://csrc.nist.gov/glossary/term/information_security', 'NIST CSRC'),
    secCh('CIA Triad: Confidentiality, Integrity and Availability', 'Core triad balancing secrecy, accuracy, and uptime.', 'https://www.geeksforgeeks.org/the-cia-triad-in-cryptography/', 'GeeksforGeeks', false),
    secCh('Security Principles and Best Practices', 'Least privilege, defense in depth, fail-safe defaults, and zero trust.', 'https://owasp.org/www-project-developer-guide/draft/design/principles/', 'OWASP'),
    secCh('Authentication and Authorization', 'Verifying identity (MFA, passwords) vs enforcing permissions (AuthZ).', 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html', 'OWASP'),
    secCh('Access Control Models', 'DAC, MAC, RBAC, and ABAC access control models.', 'https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html', 'OWASP', true, { difficulty: 'intermediate' }),
    secCh('Cryptography Fundamentals', 'Plaintext, ciphertext, keys, Kerckhoffs’s principle, and entropy.', 'https://www.cloudflare.com/learning/ssl/what-is-encryption/', 'Cloudflare Learning', false),
    secCh('Symmetric and Asymmetric Encryption', 'AES symmetric encryption vs RSA/ECC public-key cryptography.', 'https://www.cloudflare.com/learning/ssl/what-is-asymmetric-encryption/', 'Cloudflare Learning', false, { difficulty: 'intermediate' }),
    secCh('Hashing and Digital Signatures', 'SHA-256, bcrypt password hashing, HMAC, and digital signatures.', 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html', 'OWASP', true, { difficulty: 'intermediate' }),
    secCh('Public Key Infrastructure', 'Certificate Authorities (CAs), X.509 certificates, and trust chains.', 'https://www.cloudflare.com/learning/ssl/what-is-pki/', 'Cloudflare Learning', false, { difficulty: 'intermediate' }),
    secCh('Security Policies and Risk Management', 'Identifying threats, likelihood, impact, and risk mitigation.', 'https://csrc.nist.gov/pubs/sp/800/30/r1/final', 'NIST SP 800-30', true, { difficulty: 'intermediate' }),
    secCh('Vulnerability Assessment', 'CVEs, CVSS scoring, dependency scanning, and patch management.', 'https://nvd.nist.gov/', 'NIST NVD', true, { difficulty: 'intermediate' }),
    secCh('Security Auditing and Compliance', 'Audit trails, SOC 2, ISO 27001, GDPR, and access reviews.', 'https://www.nist.gov/cyberframework', 'NIST CSF', true, { difficulty: 'intermediate' }),
    secCh('Information Security Management', 'ISMS lifecycle, incident readiness, and continuous security posture.', 'https://www.nist.gov/cyberframework', 'NIST CSF', true, { difficulty: 'intermediate' }),
  ],

  'networking-and-cybersecurity:tcp-ip': [
    netCh('Introduction to TCP/IP Networking', 'How the Internet protocol suite connects hosts globally.', 'https://www.cloudflare.com/learning/network-layer/what-is-tcp-ip/', 'Cloudflare Learning', false, { difficulty: 'beginner', skill: 'TCP/IP' }),
    netCh('TCP/IP Protocol Suite', 'Core protocols: IP, ARP, ICMP, TCP, UDP, DNS, and HTTP.', 'https://www.geeksforgeeks.org/tcp-ip-model/', 'GeeksforGeeks', false, { difficulty: 'beginner', skill: 'TCP/IP' }),
    netCh('TCP/IP Layer Architecture', 'Link, Internet, Transport, and Application layer encapsulation.', 'https://www.geeksforgeeks.org/tcp-ip-model/', 'GeeksforGeeks', false, { difficulty: 'beginner', skill: 'TCP/IP' }),
    netCh('IPv4 Addressing', '32-bit dotted-decimal addresses, network/host bits, and private ranges.', 'https://www.cloudflare.com/learning/dns/glossary/what-is-my-ip-address/', 'Cloudflare Learning', false, { difficulty: 'beginner', skill: 'TCP/IP' }),
    netCh('IPv6 Addressing', '128-bit hexadecimal addresses, zero compression, and SLAAC.', 'https://www.cloudflare.com/learning/network-layer/what-is-ipv6/', 'Cloudflare Learning', false, { skill: 'TCP/IP' }),
    netCh('Subnetting and CIDR', 'CIDR masks (/24, /28), calculating subnets, and broadcast addresses.', 'https://www.geeksforgeeks.org/introduction-to-subnetting/', 'GeeksforGeeks', false, { skill: 'TCP/IP' }),
    netCh('ARP and ICMP', 'Resolving IP-to-MAC with ARP and diagnosing reachability with ICMP ping.', 'https://www.cloudflare.com/learning/ddos/glossary/internet-control-message-protocol-icmp/', 'Cloudflare Learning', false, { skill: 'TCP/IP' }),
    netCh('TCP Fundamentals and Connection Management', '3-way handshake (SYN/SYN-ACK/ACK), sequence numbers, and FIN teardown.', 'https://beej.us/guide/bgnet/', 'Beej’s Guide', true, { skill: 'TCP/IP' }),
    netCh('UDP Fundamentals', 'Connectionless datagrams for DNS, VoIP, gaming, and streaming.', 'https://www.cloudflare.com/learning/ddos/glossary/user-datagram-protocol-udp/', 'Cloudflare Learning', false, { skill: 'TCP/IP' }),
    netCh('DNS and DHCP', 'Resolving domain names and dynamically leasing IP configurations.', 'https://www.cloudflare.com/learning/dns/what-is-dns/', 'Cloudflare Learning', false, { skill: 'TCP/IP' }),
    netCh('Ports and Socket Communication', 'Well-known ports (80, 443, 22, 53) and TCP/UDP socket endpoints.', 'https://beej.us/guide/bgnet/', 'Beej’s Guide', true, { skill: 'TCP/IP' }),
    netCh('TCP/IP Routing Fundamentals', 'Default gateways, next-hop forwarding, and routing table lookups.', 'https://www.cloudflare.com/learning/network-layer/what-is-routing/', 'Cloudflare Learning', false, { skill: 'TCP/IP' }),
    netCh('Network Troubleshooting', 'Diagnosing issues with ping, traceroute, dig, nslookup, and ss/netstat.', 'https://ubuntu.com/server/docs/network-configuration', 'Ubuntu Docs', true, { skill: 'TCP/IP' }),
    netCh('Common TCP/IP Protocols', 'HTTP/HTTPS, SSH, FTP, SMTP, and SNMP protocol roles.', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview', 'MDN Web Docs', true, { skill: 'TCP/IP' }),
  ],

  'networking-and-cybersecurity:osi-model': [
    netCh('Introduction to the OSI Model', 'Why ISO standardized a 7-layer reference model for interoperability.', 'https://www.cloudflare.com/learning/ddos/glossary/open-systems-interconnection-model-osi/', 'Cloudflare Learning', false, { difficulty: 'beginner', skill: 'OSI Model' }),
    netCh('Seven Layers of the OSI Model', 'Top-down and bottom-up overview of Layers 1 through 7.', 'https://www.geeksforgeeks.org/open-systems-interconnection-model-osi/', 'GeeksforGeeks', false, { difficulty: 'beginner', skill: 'OSI Model' }),
    netCh('Physical Layer', 'Bits, electrical/optical signals, cables, hubs, and repeaters (Layer 1).', 'https://www.geeksforgeeks.org/physical-layer-in-osi-model/', 'GeeksforGeeks', false, { difficulty: 'beginner', skill: 'OSI Model' }),
    netCh('Data Link Layer', 'Frames, MAC addresses, switches, error detection (CRC), and LLC/MAC (Layer 2).', 'https://www.geeksforgeeks.org/data-link-layer/', 'GeeksforGeeks', false, { difficulty: 'beginner', skill: 'OSI Model' }),
    netCh('Network Layer', 'Packets, logical IP addressing, and routing across networks (Layer 3).', 'https://www.geeksforgeeks.org/network-layer-in-osi-model/', 'GeeksforGeeks', false, { skill: 'OSI Model' }),
    netCh('Transport Layer', 'Segments/datagrams, end-to-end delivery, ports, TCP, and UDP (Layer 4).', 'https://www.geeksforgeeks.org/transport-layer-responsibilities/', 'GeeksforGeeks', false, { skill: 'OSI Model' }),
    netCh('Session Layer', 'Establishing, synchronizing, and terminating application sessions (Layer 5).', 'https://www.geeksforgeeks.org/session-layer-in-osi-model/', 'GeeksforGeeks', false, { skill: 'OSI Model' }),
    netCh('Presentation Layer', 'Data translation, character encoding, compression, and encryption (Layer 6).', 'https://www.geeksforgeeks.org/presentation-layer-in-osi-model/', 'GeeksforGeeks', false, { skill: 'OSI Model' }),
    netCh('Application Layer', 'User-facing network services: HTTP, DNS, SMTP, and FTP (Layer 7).', 'https://www.geeksforgeeks.org/application-layer-in-osi-model/', 'GeeksforGeeks', false, { skill: 'OSI Model' }),
    netCh('Encapsulation and Decapsulation', 'Adding and stripping headers/trailers as data moves down and up the stack.', 'https://www.geeksforgeeks.org/encapsulation-and-decapsulation-in-osi-model/', 'GeeksforGeeks', false, { skill: 'OSI Model' }),
    netCh('Protocols at Each OSI Layer', 'Mapping real protocols (Ethernet, IP, TCP, TLS, HTTP) to OSI layers.', 'https://www.cloudflare.com/learning/ddos/glossary/open-systems-interconnection-model-osi/', 'Cloudflare Learning', false, { skill: 'OSI Model' }),
    netCh('Network Devices and Their Layers', 'Hubs (L1), Switches (L2), Routers (L3), and L7 Load Balancers/Firewalls.', 'https://www.geeksforgeeks.org/network-devices-hub-repeater-bridge-switch-router-gateways/', 'GeeksforGeeks', false, { skill: 'OSI Model' }),
    netCh('OSI vs TCP/IP Model', 'Comparing the 7-layer theoretical OSI model with the 4-layer TCP/IP suite.', 'https://www.geeksforgeeks.org/difference-between-osi-model-and-tcp-ip-model/', 'GeeksforGeeks', false, { skill: 'OSI Model' }),
    netCh('Real-world Network Communication and Troubleshooting', 'Layered bottom-up troubleshooting from link light to DNS/HTTP.', 'https://www.cloudflare.com/learning/ddos/glossary/open-systems-interconnection-model-osi/', 'Cloudflare Learning', false, { skill: 'OSI Model' }),
  ],

  'networking-and-cybersecurity:routing': [
    netCh('Introduction to Network Routing', 'How routers forward IP packets across interconnected networks.', 'https://www.cloudflare.com/learning/network-layer/what-is-routing/', 'Cloudflare Learning', false, { difficulty: 'beginner', skill: 'Routing' }),
    netCh('Routing Fundamentals and Routing Tables', 'Destination prefix, subnet mask, next-hop IP, interface, and metric.', 'https://www.geeksforgeeks.org/routing-tables-in-computer-network/', 'GeeksforGeeks', false, { difficulty: 'beginner', skill: 'Routing' }),
    netCh('Static and Dynamic Routing', 'Manual static routes vs automated dynamic routing protocols.', 'https://www.geeksforgeeks.org/difference-between-static-and-dynamic-routing/', 'GeeksforGeeks', false, { difficulty: 'beginner', skill: 'Routing' }),
    netCh('Default Routing', '0.0.0.0/0 default gateway routes for stub networks.', 'https://www.geeksforgeeks.org/default-routing-and-its-configuration/', 'GeeksforGeeks', false, { skill: 'Routing' }),
    netCh('Distance Vector Routing', 'Bellman-Ford algorithm, hop counts, and split horizon.', 'https://www.geeksforgeeks.org/distance-vector-routing-dvr-protocol/', 'GeeksforGeeks', false, { skill: 'Routing' }),
    netCh('Link State Routing', 'Dijkstra’s shortest-path-first (SPF) algorithm and topology databases.', 'https://www.geeksforgeeks.org/link-state-routing-in-computer-network/', 'GeeksforGeeks', false, { skill: 'Routing' }),
    netCh('RIP Protocol', 'Routing Information Protocol (RIPv1/v2), hop limit of 15, and timers.', 'https://www.geeksforgeeks.org/routing-information-protocol-rip/', 'GeeksforGeeks', false, { skill: 'Routing' }),
    netCh('OSPF Protocol', 'Open Shortest Path First areas, LSAs, DR/BDR, and cost metrics.', 'https://www.geeksforgeeks.org/open-shortest-path-first-ospf-protocol-fundamentals/', 'GeeksforGeeks', false, { difficulty: 'advanced', skill: 'Routing' }),
    netCh('BGP Fundamentals', 'Border Gateway Protocol, Autonomous Systems (AS), and Internet peering.', 'https://www.cloudflare.com/learning/security/glossary/what-is-bgp/', 'Cloudflare Learning', false, { difficulty: 'advanced', skill: 'Routing' }),
    netCh('Route Selection and Metrics', 'Longest prefix match, administrative distance, and path metrics.', 'https://www.geeksforgeeks.org/longest-prefix-matching-in-routers/', 'GeeksforGeeks', false, { skill: 'Routing' }),
    netCh('IPv4 and IPv6 Routing', 'Dual-stack forwarding tables and IPv6 neighbor discovery.', 'https://www.cloudflare.com/learning/network-layer/what-is-ipv6/', 'Cloudflare Learning', false, { skill: 'Routing' }),
    netCh('Subnetting and VLSM', 'Variable Length Subnet Masking for efficient IP address allocation.', 'https://www.geeksforgeeks.org/variable-length-subnet-mask-vlsm/', 'GeeksforGeeks', false, { skill: 'Routing' }),
    netCh('Network Address Translation', 'Static NAT, Dynamic NAT, and PAT (Port Address Translation).', 'https://www.geeksforgeeks.org/network-address-translation-nat/', 'GeeksforGeeks', false, { skill: 'Routing' }),
    netCh('Routing Configuration and Troubleshooting', 'Verifying routes, traceroute hops, and resolving asymmetric routing.', 'https://www.netacad.com/courses/networking', 'Cisco Networking Academy', true, { skill: 'Routing' }),
  ],

  'networking-and-cybersecurity:switching': [
    netCh('Introduction to Network Switching', 'How Layer 2 switches connect LAN devices efficiently without collisions.', 'https://www.netacad.com/courses/networking', 'Cisco Networking Academy', true, { difficulty: 'beginner', skill: 'Switching' }),
    netCh('Switching Fundamentals', 'Store-and-forward vs cut-through switching and collision domains.', 'https://www.geeksforgeeks.org/switching-techniques-in-computer-networks/', 'GeeksforGeeks', false, { difficulty: 'beginner', skill: 'Switching' }),
    netCh('Ethernet and MAC Addressing', 'IEEE 802.3 frames, OUI vendor prefixes, unicast/multicast/broadcast MACs.', 'https://www.geeksforgeeks.org/mac-address-in-computer-network/', 'GeeksforGeeks', false, { difficulty: 'beginner', skill: 'Switching' }),
    netCh('MAC Address Tables', 'Learning source MACs, flooding unknown unicasts, and aging timers.', 'https://www.geeksforgeeks.org/working-of-a-network-switch/', 'GeeksforGeeks', false, { difficulty: 'beginner', skill: 'Switching' }),
    netCh('Layer 2 Switching', 'Hardware ASIC forwarding within a single broadcast domain.', 'https://www.geeksforgeeks.org/layer-2-switches-and-layer-3-switches/', 'GeeksforGeeks', false, { skill: 'Switching' }),
    netCh('VLAN Fundamentals', 'Segmenting broadcast domains logically with Virtual LANs.', 'https://www.geeksforgeeks.org/virtual-lan-vlan/', 'GeeksforGeeks', false, { skill: 'Switching' }),
    netCh('VLAN Configuration', 'Assigning access ports to VLAN IDs and isolating traffic.', 'https://www.netacad.com/courses/networking', 'Cisco Networking Academy', true, { skill: 'Switching' }),
    netCh('Trunking and Inter-VLAN Routing', 'IEEE 802.1Q VLAN tagging, trunk ports, and Router-on-a-Stick.', 'https://www.geeksforgeeks.org/what-is-trunking-and-vlan-tagging/', 'GeeksforGeeks', false, { difficulty: 'advanced', skill: 'Switching' }),
    netCh('Spanning Tree Protocol', 'IEEE 802.1D/802.1w RSTP root bridge election and blocked ports.', 'https://www.geeksforgeeks.org/spanning-tree-protocol-stp/', 'GeeksforGeeks', false, { difficulty: 'advanced', skill: 'Switching' }),
    netCh('Switching Loops and Prevention', 'Broadcast storms, MAC table instability, and STP BPDU guard.', 'https://www.geeksforgeeks.org/spanning-tree-protocol-stp/', 'GeeksforGeeks', false, { difficulty: 'advanced', skill: 'Switching' }),
    netCh('Link Aggregation', 'LACP / EtherChannel bundling multiple physical links for redundancy and bandwidth.', 'https://www.geeksforgeeks.org/link-aggregation-control-protocol-lacp/', 'GeeksforGeeks', false, { skill: 'Switching' }),
    netCh('Layer 3 Switching', 'SVIs (Switched Virtual Interfaces) and wire-speed inter-VLAN routing.', 'https://www.geeksforgeeks.org/layer-2-switches-and-layer-3-switches/', 'GeeksforGeeks', false, { difficulty: 'advanced', skill: 'Switching' }),
    netCh('Switching Security', 'Port security, DHCP snooping, and preventing MAC flooding.', 'https://www.netacad.com/courses/cybersecurity', 'Cisco Networking Academy', true, { difficulty: 'advanced', skill: 'Switching' }),
    netCh('Network Switching Troubleshooting', 'Resolving duplex mismatches, VLAN misconfigurations, and STP loops.', 'https://www.netacad.com/courses/networking', 'Cisco Networking Academy', true, { skill: 'Switching' }),
  ],

  'networking-and-cybersecurity:network-security': [
    secCh('Introduction to Network Security', 'Securing confidentiality, integrity, and availability across network boundaries.', 'https://www.nist.gov/cyberframework', 'NIST CSF', true, { skill: 'Network Security' }),
    secCh('Common Network Threats', 'Eavesdropping, spoofing, MITM, and denial-of-service concepts.', 'https://www.cloudflare.com/learning/ddos/what-is-a-ddos-attack/', 'Cloudflare Learning', false, { skill: 'Network Security' }),
    secCh('Firewalls and Firewall Configuration', 'Stateful vs stateless packet filtering and allowlist rules.', 'https://www.cloudflare.com/learning/security/what-is-a-firewall/', 'Cloudflare Learning', false, { skill: 'Network Security' }),
    secCh('Intrusion Detection Systems', 'Signature-based vs anomaly-based network IDS monitoring.', 'https://www.geeksforgeeks.org/intrusion-detection-system-ids/', 'GeeksforGeeks', false, { difficulty: 'intermediate', skill: 'Network Security' }),
    secCh('Intrusion Prevention Systems', 'Inline IPS automated blocking and rule tuning.', 'https://www.geeksforgeeks.org/difference-between-ids-and-ips/', 'GeeksforGeeks', false, { difficulty: 'intermediate', skill: 'Network Security' }),
    secCh('VPN Fundamentals', 'IPsec, WireGuard, OpenVPN tunnels, and encrypted remote access.', 'https://www.cloudflare.com/learning/access-management/what-is-a-vpn/', 'Cloudflare Learning', false, { skill: 'Network Security' }),
    secCh('TLS and Secure Communication', 'TLS 1.3 handshake, forward secrecy, and HTTPS certificate validation.', 'https://www.cloudflare.com/learning/ssl/what-is-tls/', 'Cloudflare Learning', false, { difficulty: 'intermediate', skill: 'Network Security' }),
    secCh('Network Segmentation', 'DMZs, micro-segmentation, and isolating database tiers.', 'https://www.cloudflare.com/learning/access-management/what-is-network-segmentation/', 'Cloudflare Learning', false, { difficulty: 'intermediate', skill: 'Network Security' }),
    secCh('Wireless Network Security', 'WPA2/WPA3-Enterprise, 802.1X, and rogue AP prevention.', 'https://www.geeksforgeeks.org/wireless-security-protocols-wep-wpa-wpa2-wpa3/', 'GeeksforGeeks', false, { skill: 'Network Security' }),
    secCh('Network Access Control', '802.1X port-based authentication and device posture checks.', 'https://csrc.nist.gov/glossary/term/network_access_control', 'NIST CSRC', true, { difficulty: 'intermediate', skill: 'Network Security' }),
    secCh('Zero Trust Architecture', 'Never trust, always verify: identity-aware micro-perimeters.', 'https://csrc.nist.gov/pubs/sp/800/207/final', 'NIST SP 800-207', true, { difficulty: 'advanced', skill: 'Network Security' }),
    secCh('Network Monitoring and Logging', 'NetFlow, syslog, SIEM correlation, and baseline traffic analysis.', 'https://www.nist.gov/cyberframework', 'NIST CSF', true, { difficulty: 'intermediate', skill: 'Network Security' }),
    secCh('Incident Detection and Response', 'Containment, eradication, recovery, and post-incident lessons learned.', 'https://csrc.nist.gov/pubs/sp/800/61/r2/final', 'NIST SP 800-61', true, { difficulty: 'advanced', skill: 'Network Security' }),
    secCh('Network Security Best Practices', 'Least privilege, regular patching, encrypted transport, and backups.', 'https://www.nist.gov/cyberframework', 'NIST CSF', true, { skill: 'Network Security' }),
  ],

  'networking-and-cybersecurity:linux-networking': [
    linuxNetCh('Introduction to Linux Networking', 'Kernel network stack, sockets, and Linux server networking.', 'https://ubuntu.com/server/docs/network-configuration', 'Ubuntu Server Docs', { difficulty: 'beginner' }),
    linuxNetCh('Linux Network Architecture', 'Netfilter hooks, network namespaces, and virtual interfaces (veth).', 'https://www.netfilter.org/documentation/', 'Netfilter Docs'),
    linuxNetCh('Network Interfaces and Configuration', 'Configuring NICs, loopback lo, and Netplan YAML files.', 'https://ubuntu.com/server/docs/configuring-networks'),
    linuxNetCh('IP Address Management', 'Using ip addr show/add/del to inspect and assign IPv4/IPv6 addresses.', 'https://man7.org/linux/man-pages/man8/ip-address.8.html', 'Linux man-pages'),
    linuxNetCh('Routing Tables and Route Configuration', 'Viewing and modifying routes with ip route show/add.', 'https://man7.org/linux/man-pages/man8/ip-route.8.html', 'Linux man-pages'),
    linuxNetCh('DNS Configuration and Resolution', '/etc/resolv.conf, systemd-resolved, /etc/hosts, and dig.', 'https://man7.org/linux/man-pages/man1/dig.1.html', 'Linux man-pages'),
    linuxNetCh('Network Diagnostic Commands', 'ss -tulnp, ping, traceroute, mtr, and curl troubleshooting.', 'https://man7.org/linux/man-pages/man8/ss.8.html', 'Linux man-pages'),
    linuxNetCh('Packet Analysis Fundamentals', 'Capturing and filtering packets safely with tcpdump.', 'https://www.tcpdump.org/manpages/tcpdump.1.html', 'tcpdump Docs', { difficulty: 'advanced' }),
    linuxNetCh('SSH and Secure Remote Access', 'OpenSSH server hardening, key-based auth, and ssh-copy-id.', 'https://ubuntu.com/server/docs/openssh-server'),
    linuxNetCh('Firewall Configuration with UFW and nftables', 'Allowing/denying ports cleanly with UFW and modern nftables.', 'https://ubuntu.com/server/docs/firewalls'),
    linuxNetCh('Network Services and Ports', 'Inspecting listening daemons, /etc/services, and systemd sockets.', 'https://man7.org/linux/man-pages/man8/ss.8.html', 'Linux man-pages'),
    linuxNetCh('Linux Network Namespaces', 'Isolating network stacks with ip netns (the foundation of Docker/K8s).', 'https://man7.org/linux/man-pages/man8/ip-netns.8.html', 'Linux man-pages', { difficulty: 'advanced' }),
    linuxNetCh('Network Monitoring', 'Tracking interface bandwidth, dropped packets, and socket states.', 'https://ubuntu.com/server/docs/network-configuration'),
    linuxNetCh('Linux Network Troubleshooting', 'Step-by-step diagnosis of DNS, firewall, port binding, and route issues.', 'https://ubuntu.com/server/docs/network-configuration'),
  ],

  'networking-and-cybersecurity:threat-awareness': [
    secCh('Introduction to Cyber Threats', 'Understanding threat actors, attack surfaces, and defensive mindset.', 'https://www.cisa.gov/topics/cybersecurity-best-practices', 'CISA', true, { skill: 'Threat Awareness' }),
    secCh('Threats, Vulnerabilities and Risks', 'Distinguishing Threat × Vulnerability = Risk in security engineering.', 'https://csrc.nist.gov/glossary/term/risk', 'NIST CSRC', true, { skill: 'Threat Awareness' }),
    secCh('Malware and Viruses', 'Trojans, worms, rootkits, and safe endpoint hygiene.', 'https://www.cisa.gov/news-events/news/understanding-malware', 'CISA', true, { skill: 'Threat Awareness' }),
    secCh('Ransomware and Spyware', 'How ransomware spreads and why offline immutable backups protect data.', 'https://www.cisa.gov/stopransomware', 'CISA StopRansomware', true, { skill: 'Threat Awareness' }),
    secCh('Phishing and Social Engineering', 'Recognizing spear-phishing, pretexting, and spoofed login domains.', 'https://www.cisa.gov/news-events/news/avoiding-social-engineering-and-phishing-attacks', 'CISA', true, { skill: 'Threat Awareness' }),
    secCh('Password Attacks and Credential Security', 'Credential stuffing defense, password managers, and FIDO2/MFA.', 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html', 'OWASP', true, { skill: 'Threat Awareness' }),
    secCh('Network-Based Attacks', 'Understanding MITM, ARP spoofing, DNS poisoning, and DDoS defenses.', 'https://www.cloudflare.com/learning/ddos/what-is-a-ddos-attack/', 'Cloudflare Learning', false, { difficulty: 'intermediate', skill: 'Threat Awareness' }),
    secCh('Web Application Security Threats', 'XSS, CSRF, broken access control, and injection awareness.', 'https://owasp.org/www-project-top-ten/', 'OWASP', true, { difficulty: 'intermediate', skill: 'Threat Awareness' }),
    secCh('OWASP Top 10 Fundamentals', 'Industry-standard top 10 web application security risks and fixes.', 'https://owasp.org/Top10/', 'OWASP Top 10', true, { difficulty: 'intermediate', skill: 'Threat Awareness' }),
    secCh('Data Breaches and Data Protection', 'Encryption at rest/in transit, PII minimization, and secret hygiene.', 'https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html', 'OWASP', true, { skill: 'Threat Awareness' }),
    secCh('Threat Modelling', 'STRIDE threat modeling for identifying design flaws before coding.', 'https://owasp.org/www-community/Threat_Modeling', 'OWASP', true, { difficulty: 'intermediate', skill: 'Threat Awareness' }),
    secCh('Security Awareness and Prevention', 'Safe browsing, verified software sources, and least-privilege habits.', 'https://www.cisa.gov/secure-our-world', 'CISA', true, { skill: 'Threat Awareness' }),
    secCh('Incident Reporting and Response', 'Escalating suspicious activity promptly and preserving forensic logs.', 'https://csrc.nist.gov/pubs/sp/800/61/r2/final', 'NIST SP 800-61', true, { difficulty: 'intermediate', skill: 'Threat Awareness' }),
    secCh('Security Best Practices', 'Continuous learning, MFA everywhere, and defense-in-depth.', 'https://www.nist.gov/cyberframework', 'NIST CSF', true, { skill: 'Threat Awareness' }),
  ],
};
