"""Sources for the JVM proofs that exercise Android-independent storage/network paths."""


def app_sources(root):
    source = root / 'app/src/main/java'
    cockpit = source / 'de/wattpit/app/ride'
    # The actual cockpit UI and its AndroidX dependencies are built by Gradle.
    # The native storage/transport proofs use stub launch and service entry points.
    local_bms = {'LocalBms.java', 'BmsLinkLease.java', 'BmsPacket.java'}
    return [path for path in source.rglob('*.java')
            if not path.is_relative_to(cockpit) or path.name in local_bms]
