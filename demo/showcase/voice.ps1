$voice=New-Object -ComObject SAPI.SpVoice
$lines=@("When will my headphones arrive?","Your headphones are due today.","Point to track package.","Click.","When should I be home?","Today, between four and six P M.","Press space.","Press right.")
for($i=0;$i -lt $lines.Count;$i++){
if ($i -in 1,5) { continue }
$who='Zira'
$voice.Voice=($voice.GetVoices()|Where-Object {$_.GetDescription() -like "*$who*"})
$voice.Rate=0
$file=New-Object -ComObject SAPI.SpFileStream
$file.Open("$env:TEMP/voice-$i.wav",3,$false)
$voice.AudioOutputStream=$file
[void]$voice.Speak($lines[$i])
$file.Close()

}