// Report the actual default playback device; an unavailable device clears the route.
import CoreAudio
import Foundation

func read<T>(_ object: AudioObjectID, _ selector: AudioObjectPropertySelector, _ initial: T) -> T? {
    var address = AudioObjectPropertyAddress(mSelector: selector, mScope: kAudioObjectPropertyScopeGlobal, mElement: kAudioObjectPropertyElementMain)
    var value = initial
    var size = UInt32(MemoryLayout<T>.size)
    let result = withUnsafeMutablePointer(to: &value) {
        AudioObjectGetPropertyData(object, &address, 0, nil, &size, $0)
    }
    return result == noErr ? value : nil
}
struct Route: Codable, Equatable {
    var name = ""
    var uid = ""
    var airplay = false
}
func current() -> Route {
    guard let id = read(AudioObjectID(kAudioObjectSystemObject), kAudioHardwarePropertyDefaultOutputDevice, AudioDeviceID(0)), id != 0,
          let name = read(id, kAudioObjectPropertyName, Optional<Unmanaged<CFString>>.none) ?? nil,
          let uid = read(id, kAudioDevicePropertyDeviceUID, Optional<Unmanaged<CFString>>.none) ?? nil else { return Route() }
    return Route(name: name.takeRetainedValue() as String, uid: uid.takeRetainedValue() as String,
        airplay: read(id, kAudioDevicePropertyTransportType, UInt32(0)) == kAudioDeviceTransportTypeAirPlay)
}
var previous: Route?
repeat {
    let route = current()
    if route != previous {
        print(String(decoding: try! JSONEncoder().encode(route), as: UTF8.self))
        fflush(stdout)
        previous = route
    }
    if CommandLine.arguments.contains("--once") { break }
    RunLoop.current.run(until: Date(timeIntervalSinceNow: 0.25))
} while true
